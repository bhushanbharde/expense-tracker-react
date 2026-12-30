import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { getStoredTheme, normalizeTheme, THEME_STORAGE_KEY } from '../app/themeConfig';

const ThemeContext = createContext(null);

/** Owns the active theme, persistence and browser theme-color metadata. */
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const initialTheme = getStoredTheme();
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

  const value = useMemo(() => ({ theme, changeTheme }), [theme, changeTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export default function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider.');
  }
  return context;
}
