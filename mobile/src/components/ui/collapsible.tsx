
import { SymbolView } from 'expo-symbols';
import { PropsWithChildren, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function Collapsible({
  children,
  title,
}: PropsWithChildren & { title: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const theme = useTheme();

  return (
    <ThemedView style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded: isOpen }}
        onPress={() => setIsOpen((value) => !value)}
        style={({ pressed }) => [
          styles.heading,
          pressed && styles.pressedHeading,
        ]}
      >
        <ThemedView type="backgroundElement" style={styles.iconContainer}>
          <SymbolView
            name={{
              ios: 'chevron.right',
              android: 'chevron_right',
              web: 'chevron_right',
            }}
            size={13}
            weight="bold"
            tintColor="#B9A1FF"
            style={{
              transform: [{ rotate: isOpen ? '-90deg' : '90deg' }],
            }}
          />
        </ThemedView>

        <ThemedText type="smallBold" style={styles.headingText}>
          {title}
        </ThemedText>
      </Pressable>

      {isOpen && (
        <Animated.View entering={FadeIn.duration(220)}>
          <ThemedView type="backgroundElement" style={styles.content}>
            {children}
          </ThemedView>
        </Animated.View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: 'rgba(185, 161, 255, 0.18)',
    borderRadius: 16,
    overflow: 'hidden',
  },

  heading: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },

  pressedHeading: {
    opacity: 0.75,
  },

  iconContainer: {
    width: 30,
    height: 30,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(185, 161, 255, 0.22)',
  },

  headingText: {
    flex: 1,
    letterSpacing: 0.2,
  },

  content: {
    marginHorizontal: Spacing.three,
    marginBottom: Spacing.three,
    borderRadius: 12,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: 'rgba(103, 232, 249, 0.12)',
  },
});
