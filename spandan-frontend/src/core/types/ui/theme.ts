export type ThemeMode = 'light' | 'dark' | 'system';

export interface Theme {
  mode: ThemeMode;
  colorScheme: ThemeColorScheme;
  reducedMotion: boolean;
  contrast: 'normal' | 'high';
  fontSize: 'normal' | 'large' | 'x-large';
}

export interface ThemeColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  success: string;
  warning: string;
}

export interface ThemeToken {
  name: string;
  value: string;
  category: 'color' | 'spacing' | 'typography' | 'shadow' | 'radius';
  description?: string;
}
