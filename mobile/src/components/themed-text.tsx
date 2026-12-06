
import {
  Platform,
  StyleSheet,
  Text,
  type TextProps,
} from 'react-native';

import { Fonts, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?:
    | 'default'
    | 'title'
    | 'small'
    | 'smallBold'
    | 'subtitle'
    | 'link'
    | 'linkPrimary'
    | 'code';

  themeColor?: ThemeColor;
};

export function ThemedText({
  style,
  type = 'default',
  themeColor,
  ...rest
}: ThemedTextProps) {
  const theme = useTheme();

  const textColor =
    themeColor ?? (type === 'linkPrimary' ? 'primary' : 'text');

  return (
    <Text
      style={[
        { color: theme[textColor] },
        styles[type],
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  small: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
    letterSpacing: 0.2,
  },

  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  default: {
    fontSize: 16,
    lineHeight: 25,
    fontWeight: '400',
    letterSpacing: 0.15,
  },

  title: {
    fontSize: 36,
    fontWeight: '700',
    lineHeight: 44,
    letterSpacing: -0.8,
  },

  subtitle: {
    fontSize: 25,
    lineHeight: 34,
    fontWeight: '600',
    letterSpacing: -0.3,
  },

  link: {
    lineHeight: 24,
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'none',
  },

  linkPrimary: {
    lineHeight: 24,
    fontSize: 14,
    fontWeight: '600',
  },

  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({
      android: '700',
      default: '500',
    }),
    fontSize: 12,
    lineHeight: 18,
  },
});

