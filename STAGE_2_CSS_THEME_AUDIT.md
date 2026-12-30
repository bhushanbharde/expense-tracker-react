# Stage 2 – CSS and theme-token refactoring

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
