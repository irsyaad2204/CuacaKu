
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useColorScheme } from 'react-native';

import AsyncStorage from
  '@react-native-async-storage/async-storage';

import {
  LIGHT_THEME,
  DARK_THEME,
} from '../constants/themes';

const STORAGE_KEY = '@cuacaku/theme/v1';

const VALID_MODES = [
  'light',
  'dark',
  'system',
];

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemTheme = useColorScheme();

  const [mode, setMode] = useState('light');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  const queue = useRef(Promise.resolve());

  // Restore saved theme.
  useEffect(() => {
    let active = true;

    async function loadTheme() {
      try {
        const saved =
          await AsyncStorage.getItem(STORAGE_KEY);

        if (
          active &&
          VALID_MODES.includes(saved)
        ) {
          setMode(saved);
        }

      } catch {
        if (active) {
          setError(
            'Pengaturan tema gagal dibaca.'
          );
        }

      } finally {
        if (active) setReady(true);
      }
    }

    loadTheme();

    return () => {
      active = false;
    };
  }, []);

  // Resolve system preference.
  const isDark =
    mode === 'system'
      ? systemTheme === 'dark'
      : mode === 'dark';

  const colors = isDark
    ? DARK_THEME
    : LIGHT_THEME;

  // Change and persist theme.
  function changeTheme(nextMode) {
    if (
      !ready ||
      !VALID_MODES.includes(nextMode)
    ) {
      return;
    }

    setMode(nextMode);
    setError('');

    queue.current = queue.current
      .catch(() => {})
      .then(async () => {
        try {
          await AsyncStorage.setItem(
            STORAGE_KEY,
            nextMode
          );

        } catch {
          setError(
            'Pengaturan tema gagal disimpan.'
          );
        }
      });
  }

  const value = {
    mode,
    isDark,
    colors,
    ready,
    error,
    changeTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// Access theme in any component.
export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useTheme harus berada dalam ThemeProvider.'
    );
  }

  return context;
}

// Create dynamic styles.
export function useThemedStyles(createStyles) {
  const { colors } = useTheme();

  return useMemo(
    () => createStyles(colors),
    [colors, createStyles]
  );
}
