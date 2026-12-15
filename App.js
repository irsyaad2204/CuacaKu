import React from 'react';

import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';

import MainApp from './src/navigation/AppNavigator';

import {
  ThemeProvider,
} from './src/context/ThemeContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <MainApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}