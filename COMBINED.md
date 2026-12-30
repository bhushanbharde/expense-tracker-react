# Source: CATEGORY_FEATURE_REFACTOR.md

# Category Feature Refactor

## What changed

- Moved category domain operations from `src/services/categoryService.js` into `src/features/categories/services/categoryService.js`.
- Moved category UI primitives from `src/components/categories/` into `src/features/categories/components/`.
- Extracted the complete Category Management section, add/edit modal, and delete confirmation from `ProfilePage.jsx` into `CategoryManagementSection.jsx`.
- Moved category management styles out of `ProfilePage.css` into `CategoryManagementSection.css`.
- Moved category color lookup into `src/features/categories/utils/categoryUtils.js`.
- Updated existing imports in Transactions, Insights, Home, ExpenseForm, and ExpenseDataContext.
- Added `src/features/categories/index.js` as a feature public entry point.

## Preserved behavior

- Existing category storage keys and category data format are unchanged.
- Existing category service operations are unchanged.
- Renaming a category still updates existing expense references.
- Deleting a custom category still moves its existing expenses to `Other`.
- Built-in categories remain protected.
- Category icon and One Piece icon behavior remains in the category feature.

## Theme styling

`CategoryManagementSection.css` and the moved `CategoryBadge.css` use CSS custom properties for theme-dependent styling. Category palette values remain in the category service as category metadata and are applied through CSS custom properties.

## Follow-up

- Run ESLint and the production build with the project's required Node version.
- Manually test add, edit, rename, delete, icon selection, color selection, and all nine themes.


---


# Source: PHASE_2_1_DATA_MODEL.md

# Phase 2.1 â€“ Account Data Model and Legacy Migration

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


---


# Source: PHASE_2_2_ACCOUNT_MANAGEMENT.md

# Phase 2.2 â€“ Account Management UI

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


---


# Source: PHASE_2_3_README.md

# Phase 2.3 â€“ Expense Integration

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


---


# Source: PHASE_2_4_2_5_README.md

# Phase 2.4 + 2.5 â€“ Transfers, Account History and Credit Cards

This patch builds on the Phase 2.3 expense integration patch.

## Phase 2.4 â€“ Money transfers

- Adds a Transfer action to Profile â†’ Accounts & Wallets.
- Supports transfers from active cash, bank, UPI and wallet accounts.
- Supports transfers to active cash, bank, UPI, wallet and credit-card accounts.
- Prevents transfers from credit cards and prevents same-account transfers.
- Validates amount and date.
- Stores transfers separately from expenses, so transfers do not inflate expense totals or category budgets.
- Account balances recalculate from the transfer ledger.
- Transfer records can be deleted from account history, with a confirmation prompt.

## Phase 2.5 â€“ Account history and credit-card visibility

- Each account has a View history / Hide history control.
- History includes expenses and incoming/outgoing transfers, sorted by date.
- Credit cards show opening outstanding + card expenses âˆ’ payments.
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


---


# Source: PHASE_2_6_SYNC_BACKUP_INTEGRATION_README.md

# Phase 2.6 â€” Cloud Sync & Backup Integration

## Included
- Firebase sync now includes account and transfer records in the existing `users/{uid}/settings/main` document.
- Expense sync now preserves each expense's `accountId` across devices.
- First-time device reconciliation merges account and transfer records by ID instead of replacing local records with an older cloud snapshot.
- Existing cloud settings documents that do not yet contain `accounts` or `transfers` remain compatible; missing fields do not clear local data.
- Later cloud snapshots replace the local account/transfer snapshots, so archived accounts and deleted transfers are reflected across devices.
- JSON backups are now version 2 and include accounts and transfers.
- Restore supports both old version 1 backups and version 2 backups. A version 1 restore creates the default Primary Account and an empty transfer list.
- Replace and merge restore modes include accounts and transfers.

## Firestore layout
No new collection or Firebase SDK method is required. Account and transfer arrays are stored alongside budget and categories in the existing settings document. Existing Firestore access rules for the user's settings document should therefore continue to apply.

## Important
The settings document now contains the full account and transfer arrays. This is appropriate for normal personal Expense Tracker usage, but Firestore documents have a size limit. If the app later stores a very large transfer history, move transfers to their own Firestore collection.

## Local validation
Run:
```bash
npm run lint
npm run build
```

Then test:
1. Sign in and create/edit an account and a transfer.
2. Sign in on a second device/browser using the same account and confirm accounts/transfers appear.
3. Change an expense's `Paid from` account and confirm the account assignment syncs.
4. Archive an account or delete a transfer on one device and confirm the change appears on the other.
5. Download a JSON backup and confirm it contains `accounts` and `transfers`.
6. Restore a version 2 backup in both Replace and Merge modes.
7. Restore a version 1 backup (one without `accounts`/`transfers`) and confirm the Primary Account is present and transfer history is empty.

Cloud sync continues to use the existing Firebase authentication and Firestore configuration.


---


# Source: PHASE_2_7_THEME_SYNC_README.md

# Phase 2.7 â€“ Theme Cloud Sync & Multi-device Preferences

## What changed
- Added a shared `ThemeProvider`, so `AppShell` and `SyncProvider` use the same active theme state.
- Theme is stored in the existing `users/{uid}/settings/main` document; no new Firestore collection is created.
- Theme changes are detected by the existing settings sync flow and pushed to Firebase.
- A valid remote theme is applied on another device. Legacy settings documents without a `theme` field leave the local theme unchanged.
- First-device reconciliation merges account data as before and uses the cloud theme when one exists; otherwise it keeps the local theme.
- Supports the existing nine theme IDs: light, purple, blue, graphite, zen, green, anime, ghibli and onepiece.
- Corrected the settings listener diagnostic label.

## Apply
Copy the `src/` files into the matching locations in your project, replacing the existing files.

## Important
If your Firestore security rules validate the keys allowed in `users/{uid}/settings/main` using `hasOnly([...])`, add `theme` to that existing allowed-key list. Do not replace your rules with a guessed rule set.

## Test
1. Run `npm run lint` and `npm run build`.
2. Sign in on device/browser A, select a theme, and wait for the sync status to become Synced.
3. Sign in with the same Google account on device/browser B and confirm the theme is applied.
4. Change the theme on B and confirm A receives it.
5. Verify expenses, accounts, transfers, backup export and restore still work.
6. Sign out and confirm local theme selection still works.

The patch does not change the existing account/transfer reconciliation logic. If accounts still fail to sync, inspect the exact Firestore diagnostic and rules separately; theme sync cannot resolve a permission denial on the settings document.


## JSX parser compatibility fix
The theme hook contains JSX (`ThemeContext.Provider`), so it is provided as `useTheme.jsx` rather than `useTheme.js`. Existing extensionless imports such as `../hooks/useTheme` continue to resolve normally in standard React/Vite setups.


---


# Source: PROFILE_STAGE_3_REFACTOR.md

# Stage 3 â€“ Profile feature refactoring (incremental)

## Scope completed

This stage begins the ProfilePage refactor by extracting reusable, presentation-focused pieces while preserving existing class names and behavior.

### New files

- `src/features/profile/utils/profileUtils.js`
  - Category color lookup helpers
  - Currency formatting
  - Last-sync date formatting
  - Backup file-size formatting
- `src/features/profile/components/ProfileHomeSection.jsx`
  - Profile account summary
  - Sign-in/sign-out actions
  - Profile section navigation
- `src/features/profile/components/AccountSyncSection.jsx`
  - Cloud sync status
  - Last synchronized timestamp
  - Manual sync action

### Updated file

- `src/pages/ProfilePage.jsx`
  - Uses the extracted utility functions and components.
  - Retains existing state, handlers, section logic and CSS class names.

## Compatibility decisions

- No Firestore collection paths or document schemas changed.
- No LocalStorage keys changed.
- Existing CSS class names were retained; no visual redesign was intended.
- Theme-specific One Piece profile artwork remains selected by the existing `theme` prop.
- Category palette values were moved without changing their values.

## Remaining Profile refactor

The budget, category-management, backup/restore and PDF modal sections remain in `ProfilePage.jsx`. They should be extracted in subsequent small steps after this increment is validated.

## Validation

- Source-level JSX parsing: run before release.
- ESLint: pending in a Node 24.12+ environment with project dependencies installed.
- Production build: pending in a Node 24.12+ environment with project dependencies installed.
- Visual regression across all nine themes: pending.


---


# Source: README.md

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


---


# Source: REFACTORING_STAGE_1.md

# Expense Tracker â€“ Refactoring Stage 1

## What changed

1. Added `src/app/themeConfig.js` as the single source of truth for supported theme IDs, storage key, and legacy theme normalization.
2. Added `src/hooks/useTheme.js` to own theme state, persistence, root `data-theme`, and the browser `theme-color` meta tag.
3. Added `--theme-color` to all nine theme definitions in `src/styles/tokens.css`. Existing theme-color values from `AppShell` were preserved.
4. Updated `AppShell.jsx` to use `useTheme` instead of maintaining duplicate theme arrays, color maps, persistence, and theme side effects.
5. Added `src/app/AppProviders.jsx` to centralize global provider composition.
6. Added `src/app/registerServiceWorker.js` and simplified `main.jsx`.

## Compatibility preserved

- Theme IDs: light, purple, blue, graphite, zen, green, anime, ghibli, onepiece.
- Legacy `dark` theme values normalize to `purple`.
- Local storage key remains `expense-tracker:theme`.
- Existing Auth, ExpenseData, and Sync provider order is unchanged.
- PWA service worker path remains `/sw.js` and registration remains production-only.
- Existing page navigation and page components are unchanged.

## Important next steps

This is the first foundation refactor, not the complete CSS cleanup. Existing feature styles still contain literal colors, especially the One Piece-specific styles in HomePage and TransactionsPage and scenic header overlays in `styles/layout.css`. Those should be migrated in a dedicated tokenization pass so each literal is mapped to an intentional semantic token without changing the current appearance of any theme.

The next recommended task is:

1. Add missing semantic theme tokens for scenic overlays, themed summary cards, and One Piece accents.
2. Replace hardcoded color values in component/page CSS with those tokens.
3. Remove the unused Vite starter styles (`src/index.css` and `src/App.css`) after confirming no external imports or selectors depend on them.
4. Refactor `ProfilePage.jsx` into independently testable sections.

## Validation note

The archive's lockfile includes Firebase packages declaring Node.js `>=24.12.0`. The available environment used for this validation was Node.js 22.16.0, so a full dependency install/build could not be completed here. Run `npm ci`, `npm run lint`, and `npm run build` in a supported Node.js environment before deploying.


---


# Source: SETTINGS_FEATURE_REFACTOR_STAGE_7.md

# Stage 7 â€“ Settings Feature Refactor

## New structure

```text
src/features/settings/
â”œâ”€â”€ components/
â”‚   â”œâ”€â”€ ThemeSettingsSection.jsx
â”‚   â””â”€â”€ AppInstallSection.jsx
â”œâ”€â”€ hooks/
â”‚   â””â”€â”€ useAppInstall.js
â”œâ”€â”€ utils/
â”‚   â””â”€â”€ themeOptions.js
â””â”€â”€ index.js
```

## Responsibilities

- `ThemeSettingsSection` renders theme selection and calls the existing `onThemeChange` callback.
- `themeOptions.js` centralizes all nine theme options and their icon mappings.
- `AppInstallSection` renders PWA installation status, install action, and fallback instructions.
- `useAppInstall` owns installation UI state and the install prompt flow.
- `SettingsPage.jsx` composes the two sections.

## Compatibility preserved

- All nine theme IDs, labels, icons, and custom icon asset paths remain unchanged.
- One Piece-specific icon behavior is preserved.
- Existing CSS selectors and `SettingsPage.css` remain in place.
- Existing `SettingsPage` props and parent integration remain unchanged.

## Validation

Syntax, relative imports, and ZIP integrity were checked. Production build, ESLint, and manual browser testing across all themes remain pending.


---


# Source: STAGE_2_CSS_THEME_AUDIT.md

# Stage 2 â€“ CSS and theme-token refactoring

## Completed

- Replaced hardcoded color values in feature/component CSS with semantic CSS custom properties.
- Added semantic summary-card and scenic-header tokens to `src/styles/tokens.css`.
- Added a dedicated One Piece palette in the One Piece theme token block so One Piece styling remains theme-scoped without embedding colors in page CSS.
- Updated Home, Transactions, Settings, Profile, Expense Form and shared layout styles to consume tokens.
- Removed the unused Vite starter `src/index.css` and `src/App.css`; neither was imported by the application.
- Preserved existing theme selectors and theme-specific image assets.

## Validation performed

- Parsed every remaining CSS file with PostCSS successfully.
- Confirmed no hex, RGB, HSL or named color literals remain in CSS files outside `src/styles/tokens.css`.
- Confirmed the removed starter styles were not imported by the application.

## Not yet verified

- Browser-level visual comparison for all nine themes.
- Full ESLint run and production build. Dependencies are not installed in this working archive, so those checks must be run in the user's Node environment.

## Theme rule going forward

Component and feature CSS must use semantic CSS variables. New colors must be added to the centralized theme token definitions, not hardcoded in component styles. Theme-specific artwork may continue to use separate image assets.

## Runtime note

The local validation environment is Node 22.16.0. The resolved Firebase packages in this lockfile declare Node `>=24.12.0`, so dependency installation/build/lint validation was not completed here. Use Node 24.12.0 or newer before running `npm ci`, `npm run lint`, and `npm run build`.


---


# Source: STAGE_3C_PROFILE_SECTION_REFACTOR.md

# Stage 3C â€“ Profile Section Refactoring

## Objective
Reduce the responsibilities and JSX size of `ProfilePage` by extracting the budget and backup/restore presentation into focused profile feature components, while keeping existing behavior and state ownership unchanged.

## Changes

### New components
- `src/features/profile/components/BudgetSettingsSection.jsx`
  - Monthly budget card and progress display
  - Remaining/over-budget display and budget tips
  - Calls the parent-provided edit-budget handler
- `src/features/profile/components/BackupRestoreSection.jsx`
  - JSON backup download action
  - Full and custom PDF report actions
  - Restore mode selection and JSON file input
  - Backup history display and status messages

### Profile feature exports
- Added `src/features/profile/index.js` barrel exports for profile components and utilities.

### ProfilePage
- Replaced the inline budget and backup/restore sections with the extracted components.
- Kept state, data operations, validation, and event handlers in `ProfilePage` for this stage. This avoids changing persistence and restore behavior while reducing page-level presentation code.
- Kept budget, restore-confirmation, and custom-PDF modal orchestration in `ProfilePage`; moving those workflows into dedicated hooks/services can be considered in a later stage.
- Category management remains in `src/features/categories/`.

## Validation
- TypeScript JSX parser: all 39 JS/JSX source files parsed with zero syntax errors.
- Relative import check: no missing relative imports.
- Full ESLint, production build, and browser/manual interaction testing were not run because dependencies are not installed in this working copy.

## Notes
No intended changes were made to budget calculations, backup file structure, import validation, merge/replace restore behavior, backup history, or PDF export options.


---


# Source: STAGE_3D_BUSINESS_LOGIC_REFACTOR.md

# Stage 3D â€“ Business Logic Refactoring

## Objective

Move profile-specific business logic out of `ProfilePage.jsx` while preserving the existing user interface and behavior.

## Changes

### Profile hooks

- `src/features/profile/hooks/useProfileBudget.js`
  - Calculates current-month spending, remaining budget and percentage used.
  - Provides budget tips and budget modal handlers.
- `src/features/profile/hooks/useProfileBackup.js`
  - Owns backup download, import, restore confirmation and restore execution state.
  - Coordinates replace and merge restore modes with the expense data context.
- `src/features/profile/hooks/useProfilePdfReport.js`
  - Owns full and custom PDF export state, validation and actions.

### Feature services

- `src/features/profile/services/backupService.js`
  - Reads and saves backup history.
  - Creates backup payloads.
  - Parses and validates imported backup files.
  - Merges imported expenses and categories with existing data.
- Moved the PDF generation service to `src/features/reports/services/pdfReportService.js`.

## Profile page

`src/pages/ProfilePage.jsx` now coordinates feature sections and hooks. Its size decreased from approximately 936 lines in Stage 3C to 514 lines in Stage 3D.

## Behavior preserved

- JSON backup structure and filename format.
- Last 10 backup-history entries.
- Import remains disabled while signed in.
- Backup file validation and restore confirmation.
- Replace and merge restore behavior.
- Theme restoration for supported imported themes.
- Full and custom PDF export options and validation.
- Monthly budget calculations and budget messages.

## Validation

- JavaScript/JSX parser: all 43 source files parsed without syntax errors.
- Relative import check: no missing relative imports.
- Full ESLint, Vite production build and manual browser testing have not been run in this environment.


---


# Source: STAGE_8_APP_WIDE_CLEANUP.md

# Stage 8 â€“ Application-wide Cleanup

## Changes
- Added `src/app/config/navigationConfig.js` as the shared source for page metadata, navigation items, and brand metadata.
- Sidebar and bottom navigation now use the same navigation definition, removing duplicated item arrays and the separate One Piece icon filename map.
- Added explicit `type="button"` and consistent `aria-current` state to sidebar navigation.
- Extracted PWA `beforeinstallprompt` and `appinstalled` event handling into `usePwaInstallPrompt`.
- Simplified `AppShell` and moved page title/subtitle definitions into shared app configuration.

## Preserved
- Existing page IDs, titles, subtitles, navigation order, and icon choices.
- One Piece bottom-navigation image assets and theme-specific behavior.
- Existing theme selection and all nine theme identifiers.
- Existing CSS class names and stylesheet files.

## Validation
Syntax parsing, relative import resolution, and ZIP integrity are checked for this stage. Production build, ESLint, and manual visual testing remain pending.


---


# Source: STAGE_9_QUALITY_REVIEW.md

# Stage 9 â€“ Code Quality & Runtime Review

## Completed
- Reviewed the application source inventory and npm scripts.
- Parsed all 75 JavaScript/JSX source files; no syntax errors were detected.
- Checked relative imports across the source tree; no missing relative imports were found.
- Removed unused Vite starter assets `src/assets/react.svg` and `src/assets/vite.svg` after confirming there were no project references.
- Added `.nvmrc` with Node `24.12.0`.
- Added a Node engine requirement (`>=24.12.0`) to `package.json`.

## Runtime compatibility finding
The lockfile resolves Firebase packages that declare Node `>=24.12.0`. The available validation runtime was Node `22.16.0`, which produced engine warnings during the attempted dependency installation. The install did not complete within the available execution window, so ESLint and the production build could not be run here.

## Recommended local verification
Use Node `24.12.0` or newer, then run:

```bash
npm ci
npm run lint
npm run build
npm run dev
```

After the build succeeds, manually test navigation, transaction CRUD, budgets, insights, profile/settings, data backup/restore, sync, PWA installation, and all nine themes.

## Scope
No business logic, theme styling, or feature behavior was intentionally changed in this stage.


---


# Source: TRANSACTIONS_FEATURE_REFACTOR.md

# Stage 4 â€“ Transactions Feature Refactoring

## Structure

```text
src/features/transactions/
â”œâ”€â”€ components/
â”‚   â”œâ”€â”€ TransactionDetail.jsx
â”‚   â”œâ”€â”€ TransactionFilterModal.jsx
â”‚   â”œâ”€â”€ TransactionHistory.jsx
â”‚   â””â”€â”€ TransactionSearchBar.jsx
â”œâ”€â”€ hooks/
â”‚   â””â”€â”€ useTransactions.js
â”œâ”€â”€ utils/
â”‚   â””â”€â”€ transactionUtils.js
â””â”€â”€ index.js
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


---

