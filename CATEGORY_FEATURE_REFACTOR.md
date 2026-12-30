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
