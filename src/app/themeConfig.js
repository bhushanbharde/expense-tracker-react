/**
 * Central theme registry. Keep theme identifiers in one place so the UI,
 * theme selector and persistence layer cannot drift apart.
 */
export const THEME_STORAGE_KEY = 'expense-tracker:theme';

export const THEMES = Object.freeze([
  'light',
  'purple',
  'blue',
  'graphite',
  'zen',
  'green',
  'anime',
  'ghibli',
  'onepiece',
]);

export function normalizeTheme(theme) {
  // Backward compatibility with the previous generic dark theme identifier.
  if (theme === 'dark') return 'purple';

  return THEMES.includes(theme) ? theme : 'light';
}

export function getStoredTheme() {
  try {
    return normalizeTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'light';
  }
}
