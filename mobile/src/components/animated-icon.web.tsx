
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Keyframe,
  Easing,
} from 'react-native-reanimated';

const DURATION = 600;

export function AnimatedSplashOverlay() {
  return null;
}

const keyframe = new Keyframe({
  0: {
    transform: [{ scale: 0 }],
    opacity: 0,
  },
  60: {
    transform: [{ scale: 1.15 }],
    opacity: 1,
    easing: Easing.elastic(0.8),
  },
  100: {
    transform: [{ scale: 1 }],
    opacity: 1,
  },
});

const logoKeyframe = new Keyframe({
  0: {
    opacity: 0,
    transform: [{ scale: 0.8 }],
  },
  60: {
    opacity: 0,
    transform: [{ scale: 1.2 }],
  },
  100: {
    transform: [{ scale: 1 }],
    opacity: 1,
    easing: Easing.elastic(0.8),
  },
});

const glowKeyframe = new Keyframe({
  0: {
    transform: [{ scale: 0.7 }],
    opacity: 0,
  },
  100: {
    transform: [{ scale: 1 }],
    opacity: 1,
    easing: Easing.out(Easing.cubic),
  },
});

export function AnimatedIcon() {
  return (
    <View style={styles.iconContainer}>
      <Animated.View
        entering={glowKeyframe.duration(DURATION)}
        style={styles.glow}
      />

      <Animated.View
        style={styles.background}
        entering={keyframe.duration(DURATION)}
      />

      <Animated.View
        style={styles.imageContainer}
        entering={logoKeyframe.duration(DURATION)}
      >
        <Image
          style={styles.image}
          source={require('@/assets/images/icon.png')}
          contentFit="contain"
          accessibilityLabel="UT-VL official logo"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },

  glow: {
    width: 150,
    height: 150,
    position: 'absolute',
    borderRadius: 75,
    backgroundColor: 'rgba(136, 116, 255, 0.15)',
    shadowColor: '#8874FF',
    shadowOpacity: 0.8,
    shadowRadius: 30,
    elevation: 12,
  },

  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 128,
    height: 128,
    zIndex: 100,
  },

  image: {
    width: 92,
    height: 92,
  },

  background: {
    width: 128,
    height: 128,
    position: 'absolute',
    borderRadius: 36,
    backgroundColor: '#11152B',
    borderWidth: 1,
    borderColor: 'rgba(185, 161, 255, 0.35)',
  },
});

