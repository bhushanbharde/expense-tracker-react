import { useCallback, useEffect, useState } from 'react';

import { getStoredTheme, normalizeTheme, THEME_STORAGE_KEY } from '../app/themeConfig';

/**
 * Owns the active theme, persistence and browser theme-color metadata.
 * Theme colors themselves are defined in styles/tokens.css.
 */
export default function useTheme() {
  const [theme, setTheme] = useState(() => {
    const initialTheme = getStoredTheme();

    // Apply synchronously during initialization to avoid a light-theme flash.
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = initialTheme;
    }

    return initialTheme;
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // The app can still run when browser storage is unavailable.
    }

    const themeColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--theme-color')
      .trim();
    const meta = document.querySelector('meta[name="theme-color"]');

    if (meta && themeColor) {
      meta.setAttribute('content', themeColor);
    }
  }, [theme]);

  const changeTheme = useCallback((nextTheme) => {
    setTheme(normalizeTheme(nextTheme));
  }, []);

  return { theme, changeTheme };
}
