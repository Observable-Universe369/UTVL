
import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  Keyframe,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const DURATION = 600;

export function AnimatedSplashOverlay() {
  const [animate, setAnimate] = useState(false);
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const splashKeyframe = new Keyframe({
    0: {
      transform: [{ scale: 0.85 }],
      opacity: 1,
    },
    20: {
      opacity: 1,
    },
    70: {
      opacity: 0,
      easing: Easing.out(Easing.cubic),
    },
    100: {
      opacity: 0,
      transform: [{ scale: 1.05 }],
    },
  });

  const image = (
    <Image
      style={styles.image}
      source={require('@/assets/images/explore.png')}
      contentFit="contain"
      accessibilityLabel="UT-VL official logo"
    />
  );

  return animate ? (
    <Animated.View
      entering={splashKeyframe.duration(DURATION).withCallback((finished) => {
        'worklet';
        if (finished) {
          scheduleOnRN(setVisible, false);
        }
      })}
      style={styles.splashOverlay}
    >
      {image}
    </Animated.View>
  ) : (
    <View
      onLayout={() => {
        SplashScreen.hideAsync().finally(() => {
          setAnimate(true);
        });
      }}
      style={styles.splashOverlay}
    >
      {image}
    </View>
  );
}

const keyframe = new Keyframe({
  0: {
    transform: [{ scale: 0.2 }],
    opacity: 0,
  },
  100: {
    transform: [{ scale: 1 }],
    opacity: 1,
    easing: Easing.elastic(0.7),
  },
});

const logoKeyframe = new Keyframe({
  0: {
    transform: [{ scale: 1.3 }],
    opacity: 0,
  },
  40: {
    transform: [{ scale: 1.3 }],
    opacity: 0,
  },
  100: {
    opacity: 1,
    transform: [{ scale: 1 }],
    easing: Easing.elastic(0.7),
  },
});

export function AnimatedIcon() {
  return (
    <View style={styles.iconContainer}>
      <Animated.View
        entering={keyframe.duration(DURATION)}
        style={styles.glow}
      />

      <Animated.View
        entering={keyframe.duration(DURATION)}
        style={styles.background}
      />

      <Animated.View
        style={styles.imageContainer}
        entering={logoKeyframe.duration(DURATION)}
      >
        <Image
          style={styles.image}
          source={require('@/assets/images/explore.png')}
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
    backgroundColor: 'rgba(136, 116, 255, 0.12)',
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
    borderRadius: 36,
    backgroundColor: '#11152B',
    borderWidth: 1,
    borderColor: 'rgba(185, 161, 255, 0.35)',
    width: 128,
    height: 128,
    position: 'absolute',
  },

  splashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#070910',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
});
