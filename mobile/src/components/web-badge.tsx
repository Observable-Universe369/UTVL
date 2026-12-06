
import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import { ThemedView } from './themed-view';
import { Spacing } from '@/constants/theme';

export function WebBadge() {
  return (
    <ThemedView style={styles.container}>
      <Image
        source={require('@/assets/images/icon.png')}
        contentFit="contain"
        style={styles.logo}
        accessibilityLabel="UT-VL official logo"
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.five,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 140,
    height: 70,
  },
});
