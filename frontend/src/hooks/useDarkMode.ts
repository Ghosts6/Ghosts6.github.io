import { createContext, useContext, useState, useEffect } from 'react';

type Theme = [boolean, () => void];
export const ThemeContext = createContext<Theme | null>(null);

export function useThemeState(): Theme {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const savedMode = localStorage.getItem('darkMode');
    return savedMode ? JSON.parse(savedMode) : false;
  });

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return [isDarkMode, toggleDarkMode];
}

export default function useDarkMode(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useDarkMode requires a ThemeContext provider');
  return theme;
}
