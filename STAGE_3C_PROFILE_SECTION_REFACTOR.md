# Stage 3C – Profile Section Refactoring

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
