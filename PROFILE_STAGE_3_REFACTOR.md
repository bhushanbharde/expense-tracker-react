# Stage 3 – Profile feature refactoring (incremental)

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
