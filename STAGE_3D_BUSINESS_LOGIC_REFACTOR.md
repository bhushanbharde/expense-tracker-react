# Stage 3D – Business Logic Refactoring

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
