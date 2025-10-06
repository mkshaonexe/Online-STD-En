
import React, { createContext, useContext, useState, useEffect } from 'react';

type ThemeType = 'modern' | 'dark' | 'green' | 'blue' | 'orange' | 'ash';

interface ThemeContextType {
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeType>('modern');

  useEffect(() => {
    const savedTheme = localStorage.getItem('study-app-theme') as ThemeType;
    if (savedTheme && ['modern', 'dark', 'green', 'blue', 'orange', 'ash'].includes(savedTheme)) {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('study-app-theme', theme);
    
    // Remove any existing theme classes
    document.documentElement.classList.remove('dark', 'modern', 'green', 'blue', 'orange', 'ash');
    
    // Apply the current theme
    document.documentElement.classList.add(theme);
    
    // Keep the data attribute for backward compatibility
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
