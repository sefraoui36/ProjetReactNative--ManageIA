import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const light = {
  dark: false,
  bg: '#F6F7FB',
  card: '#FFFFFF',
  soft: '#EEF1F7',
  border: '#E3E8F1',
  text: '#14233D',
  muted: '#64748B',
  primary: '#1B365D',
  accent: '#A34B00',
  onAccent: '#FFFFFF',
  success: '#15803D',
  danger: '#B91C1C',
};

export type Theme = typeof light;

export const darkTheme: Theme = {
  dark: true,
  bg: '#0B1220',
  card: '#141E30',
  soft: '#1D2A40',
  border: '#26354F',
  text: '#F1F5F9',
  muted: '#94A3B8',
  primary: '#8FB4F0',
  accent: '#F08A24',
  onAccent: '#1A1005',
  success: '#4ADE80',
  danger: '#F87171',
};

const Ctx = createContext<{ t: Theme; toggle: () => void }>({ t: light, toggle: () => {} });
export const useTheme = () => useContext(Ctx);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [choice, setChoice] = useState<'light' | 'dark' | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('theme')
      .then((v) => (v === 'light' || v === 'dark') && setChoice(v))
      .catch(() => {});
  }, []);

  const isDark = choice ? choice === 'dark' : system === 'dark';
  const toggle = () => {
    const next = isDark ? 'light' : 'dark';
    setChoice(next);
    AsyncStorage.setItem('theme', next).catch(() => {});
  };

  return <Ctx.Provider value={{ t: isDark ? darkTheme : light, toggle }}>{children}</Ctx.Provider>;
}
