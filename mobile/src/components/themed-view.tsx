
import {
  useColorScheme,
  View,
  type ViewProps,
} from 'react-native';

import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  type?: ThemeColor;
};

export function ThemedView({
  style,
  lightColor,
  darkColor,
  type = 'background',
  ...otherProps
}: ThemedViewProps) {
  const theme = useTheme();
  const colorScheme = useColorScheme();

  const backgroundColor =
    colorScheme === 'dark'
      ? darkColor ?? theme[type]
      : lightColor ?? theme[type];

  return (
    <View
      style={[
        { backgroundColor },
        style,
      ]}
      {...otherProps}
    />
  );
}
