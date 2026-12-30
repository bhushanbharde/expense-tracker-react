# Phase 2.7 – Theme Cloud Sync & Multi-device Preferences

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
