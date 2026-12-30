# Stage 7 – Settings Feature Refactor

## New structure

```text
src/features/settings/
├── components/
│   ├── ThemeSettingsSection.jsx
│   └── AppInstallSection.jsx
├── hooks/
│   └── useAppInstall.js
├── utils/
│   └── themeOptions.js
└── index.js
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
