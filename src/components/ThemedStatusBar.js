import React from 'react';
import { StatusBar } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function ThemedStatusBar() {
  const { isDark } = useTheme();

  return (
    <StatusBar
      animated
      hidden={false}
      barStyle={
        isDark
          ? 'light-content'
          : 'dark-content'
      }
    />
  );
}