
import React from 'react';

import {
  DarkTheme,
  Stack,
  ThemeProvider,
} from 'expo-router';

import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

void SplashScreen.preventAutoHideAsync();

const UTVLTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#000000',
    card: '#000000',
    text: '#FFFFFF',
    border: '#252525',
    primary: '#FFFFFF',
    notification: '#FFFFFF',
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={UTVLTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: '#000000',
          },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="video" />
      </Stack>

      <AnimatedSplashOverlay />
    </ThemeProvider>
  );
}
