# Expense Tracker – Refactoring Stage 1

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
