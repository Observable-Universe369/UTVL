
import { DarkTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';

SplashScreen.preventAutoHideAsync();

const UTVLTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#070910',
    card: '#0A0D17',
    text: '#F5F3FF',
    border: '#252B46',
    primary: '#B9A1FF',
    notification: '#67E8F9',
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={UTVLTheme}>
      <AnimatedSplashOverlay />
      <AppTabs />
    </ThemeProvider>
  );
}
