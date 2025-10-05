export type ColorTheme = 'warm' | 'cool';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  highlight: string;
  glow: string;
}

export const WARM_COLORS: ThemeColors = {
  primary: '#FF6B35',
  secondary: '#FFB74D',
  accent: '#FFC857',
  highlight: '#FF006E',
  glow: 'rgba(255, 107, 53, 0.3)',
};

export const COOL_COLORS: ThemeColors = {
  primary: '#06B6D4',
  secondary: '#14B8A6',
  accent: '#3B82F6',
  highlight: '#6366F1',
  glow: 'rgba(6, 182, 212, 0.3)',
};

export const BABY_COLORS_WARM = [
  '#FF6B35',
  '#FFB74D',
  '#FFC857',
  '#FF006E',
  '#FFD54F',
  '#FFAB91',
];

export const BABY_COLORS_COOL = [
  '#06B6D4',
  '#14B8A6',
  '#3B82F6',
  '#6366F1',
  '#10B981',
  '#8B5CF6',
];

export function getThemeColors(theme: ColorTheme): ThemeColors {
  return theme === 'warm' ? WARM_COLORS : COOL_COLORS;
}

export function getBabyColors(theme: ColorTheme): string[] {
  return theme === 'warm' ? BABY_COLORS_WARM : BABY_COLORS_COOL;
}

export function getBabyColor(theme: ColorTheme, babyIndex: number): string {
  const colors = getBabyColors(theme);
  return colors[babyIndex % colors.length];
}
