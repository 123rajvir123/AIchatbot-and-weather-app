import { useEffect, useMemo, useState } from 'react';
import { THEME_STORAGE_KEY, ThemeContext, getPreferredTheme } from './context.js';

export default function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getPreferredTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const value = useMemo(() => {
    const setTheme = (next) => setThemeState(next === 'light' ? 'light' : 'dark');
    const toggleTheme = () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
    return { theme, setTheme, toggleTheme };
  }, [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
