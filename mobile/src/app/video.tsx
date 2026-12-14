
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import YouTubePlayer from '@/components/youtube-player';

const C = {
  bg: '#000000',
  surface: '#111111',
  border: '#252525',
  white: '#FFFFFF',
  muted: '#A0A0A0',
  error: '#FF7777',
};

export default function VideoScreen() {
  const params = useLocalSearchParams<{
    id?: string;
    title?: string;
    channel?: string;
    description?: string;
  }>();

  const videoId =
    typeof params.id === 'string' ? params.id : '';

  const title =
    typeof params.title === 'string'
      ? params.title
      : 'Untitled video';

  const channel =
    typeof params.channel === 'string'
      ? params.channel
      : 'Unknown creator';

  const description =
    typeof params.description === 'string'
      ? params.description
      : '';

  const [playerReady, setPlayerReady] = useState(false);
  const [playerError, setPlayerError] = useState('');

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={C.bg}
      />

      <View style={styles.header}>
        <Pressable
          onPress={goBack}
          style={styles.back}
          hitSlop={10}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <Text style={styles.brand}>UT-VL</Text>

        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.playerContainer}>
          {videoId ? (
            <YouTubePlayer
              videoId={videoId}
              onReady={() => {
                setPlayerReady(true);
                setPlayerError('');
              }}
              onError={(message) => {
                setPlayerError(message);
                setPlayerReady(true);
              }}
            />
          ) : (
            <View style={styles.playerPlaceholder}>
              <Text style={styles.errorText}>
                No valid YouTube video was selected.
              </Text>
            </View>
          )}
        </View>

        {!playerReady && !playerError && videoId ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={C.white} />
            <Text style={styles.muted}>
              Connecting to YouTube...
            </Text>
          </View>
        ) : null}

        {playerError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              {playerError}
            </Text>

            <Text style={styles.errorHint}>
              This video may not permit embedded playback.
            </Text>
          </View>
        ) : null}

        <View style={styles.details}>
          <Text style={styles.title}>{title}</Text>

          <Text style={styles.channel}>{channel}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>
            ABOUT THIS VIDEO
          </Text>

          <Text style={styles.description}>
            {description ||
              'No description is available for this video.'}
          </Text>
        </View>

        <View style={styles.bottom}>
          <Text style={styles.bottomText}>
            THINK BEYOND. BUILD WITHOUT LIMITS.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },
  header: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  back: {
    width: 42,
    height: 42,
    justifyContent: 'center',
  },
  backText: {
    color: C.white,
    fontSize: 38,
    lineHeight: 42,
  },
  brand: {
    color: C.white,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1,
  },
  headerRight: {
    width: 42,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 35,
  },
  playerContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000000',
  },
  playerPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C.surface,
    padding: 20,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 17,
    paddingVertical: 15,
  },
  muted: {
    color: C.muted,
    fontSize: 12,
  },
  errorBox: {
    margin: 16,
    padding: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
  },
  errorText: {
    color: C.error,
    fontSize: 13,
    textAlign: 'center',
  },
  errorHint: {
    color: C.muted,
    fontSize: 11,
    marginTop: 7,
  },
  details: {
    paddingHorizontal: 17,
    paddingTop: 20,
  },
  title: {
    color: C.white,
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
  },
  channel: {
    color: C.muted,
    fontSize: 13,
    marginTop: 10,
  },
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 20,
  },
  sectionLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  description: {
    color: '#D0D0D0',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 11,
  },
  bottom: {
    paddingHorizontal: 17,
    marginTop: 35,
  },
  bottomText: {
    color: '#777777',
    fontSize: 9,
    letterSpacing: 1,
    textAlign: 'center',
  },
});
