# Stage 8 – Application-wide Cleanup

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
