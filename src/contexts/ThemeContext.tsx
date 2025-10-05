import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { ColorTheme, getThemeColors, getBabyColor, type ThemeColors } from '../lib/colors';

interface ThemeContextType {
  theme: ColorTheme;
  themeColors: ThemeColors;
  setTheme: (theme: ColorTheme) => Promise<void>;
  getBabyColorByIndex: (index: number) => string;
  loading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ColorTheme>('warm');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadUserTheme();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadUserTheme = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('user_settings')
      .select('color_theme')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!error && data) {
      setThemeState(data.color_theme as ColorTheme);
    } else if (!data) {
      await supabase
        .from('user_settings')
        .insert([{ user_id: user.id, color_theme: 'warm' }]);
    }

    setLoading(false);
  };

  const setTheme = async (newTheme: ColorTheme) => {
    if (!user) return;

    setThemeState(newTheme);

    const { error } = await supabase
      .from('user_settings')
      .upsert({
        user_id: user.id,
        color_theme: newTheme,
      });

    if (error) {
      console.error('Failed to save theme:', error);
    }
  };

  const getBabyColorByIndex = (index: number) => {
    return getBabyColor(theme, index);
  };

  const themeColors = getThemeColors(theme);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeColors,
        setTheme,
        getBabyColorByIndex,
        loading,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
