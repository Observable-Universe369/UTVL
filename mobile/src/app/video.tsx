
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

import YouTubePlayer from './youtube_player';

const C = {
  background: '#000000',
  surface: '#101010',
  elevated: '#181818',
  border: '#252525',
  white: '#FFFFFF',
  secondary: '#A1A1A1',
  muted: '#666666',
  error: '#FF7777',
};

type PlayerState =
  | 'unstarted'
  | 'playing'
  | 'paused'
  | 'buffering'
  | 'ended'
  | 'error';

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
  const [playerState, setPlayerState] =
    useState<PlayerState>('unstarted');
  const [retryCount, setRetryCount] = useState(0);
  const [descriptionExpanded, setDescriptionExpanded] =
    useState(false);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const retryPlayback = () => {
    setPlayerError('');
    setPlayerReady(false);
    setPlayerState('unstarted');
    setRetryCount((count) => count + 1);
  };

  const handlePlayerError = (message: string) => {
    setPlayerError(message);
    setPlayerReady(true);
    setPlayerState('error');
  };

  const statusLabel: Record<PlayerState, string> = {
    unstarted: 'READY TO WATCH',
    playing: 'NOW PLAYING',
    paused: 'PAUSED',
    buffering: 'BUFFERING',
    ended: 'VIDEO ENDED',
    error: 'PLAYBACK ERROR',
  };

  const descriptionIsLong = description.length > 220;

  const displayedDescription =
    descriptionExpanded || !descriptionIsLong
      ? description
      : `${description.slice(0, 220).trim()}...`;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={C.background}
      />

      <View style={styles.header}>
        <Pressable
          onPress={goBack}
          style={styles.backButton}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>

        <Text style={styles.brand}>UT-VL</Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* VIDEO PLAYER */}

        <View style={styles.playerContainer}>
          {videoId ? (
            <YouTubePlayer
              key={`${videoId}-${retryCount}`}
              videoId={videoId}
              onReady={() => {
                setPlayerReady(true);
                setPlayerError('');
              }}
              onStateChange={(state) => {
                setPlayerState(state);
              }}
              onError={handlePlayerError}
            />
          ) : (
            <View style={styles.playerPlaceholder}>
              <Text style={styles.placeholderTitle}>
                Video unavailable
              </Text>
              <Text style={styles.placeholderDescription}>
                No valid video was selected.
              </Text>
            </View>
          )}
        </View>

        {/* PLAYER STATUS */}

        {videoId && !playerReady && !playerError ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator
              color={C.white}
              size="small"
            />
            <Text style={styles.loadingText}>
              Preparing your video...
            </Text>
          </View>
        ) : null}

        {playerError ? (
          <View style={styles.errorContainer}>
            <View style={styles.errorContent}>
              <Text style={styles.errorTitle}>
                Playback interrupted
              </Text>

              <Text style={styles.errorMessage}>
                {playerError}
              </Text>
            </View>

            <Pressable
              onPress={retryPlayback}
              style={styles.retryButton}
              accessibilityRole="button"
            >
              <Text style={styles.retryText}>
                TRY AGAIN
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* VIDEO INFORMATION */}

        <View style={styles.details}>
          <View style={styles.statusRow}>
            <View style={styles.statusIndicator} />

            <Text style={styles.statusText}>
              {statusLabel[playerState]}
            </Text>
          </View>

          <Text style={styles.videoTitle}>
            {title}
          </Text>

          <View style={styles.channelContainer}>
            <View style={styles.channelAvatar}>
              <Text style={styles.channelInitial}>
                {channel.trim().charAt(0).toUpperCase() || 'U'}
              </Text>
            </View>

            <View style={styles.channelInformation}>
              <Text
                style={styles.channelName}
                numberOfLines={2}
              >
                {channel}
              </Text>

              <Text style={styles.channelCaption}>
                CONTENT CREATOR
              </Text>
            </View>
          </View>

          {/* DESCRIPTION */}

          <View style={styles.descriptionCard}>
            <Text style={styles.descriptionHeading}>
              ABOUT THIS VIDEO
            </Text>

            <Text style={styles.descriptionText}>
              {description
                ? displayedDescription
                : 'No description is available for this video.'}
            </Text>

            {descriptionIsLong ? (
              <Pressable
                onPress={() =>
                  setDescriptionExpanded((expanded) => !expanded)
                }
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text style={styles.readMore}>
                  {descriptionExpanded ? 'SHOW LESS' : 'READ MORE'}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* FOOTER */}

          <View style={styles.footer}>
            <View style={styles.footerLine} />

            <Text style={styles.footerBrand}>
              UT-VL
            </Text>

            <Text style={styles.footerTagline}>
              DISCOVER KNOWLEDGE. EXPLORE IDEAS.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.background,
  },

  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },

  backButton: {
    width: 40,
    height: 44,
    justifyContent: 'center',
  },

  backIcon: {
    color: C.white,
    fontSize: 37,
    lineHeight: 42,
    fontWeight: '300',
  },

  brand: {
    color: C.white,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1.8,
  },

  headerSpacer: {
    flex: 1,
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingBottom: 30,
  },

  playerContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000000',
  },

  playerPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.surface,
  },

  placeholderTitle: {
    color: C.white,
    fontSize: 16,
    fontWeight: '600',
  },

  placeholderDescription: {
    color: C.secondary,
    fontSize: 12,
    marginTop: 8,
  },

  loadingContainer: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 19,
    gap: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },

  loadingText: {
    color: C.secondary,
    fontSize: 12,
  },

  errorContainer: {
    marginHorizontal: 16,
    marginTop: 15,
    padding: 16,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
  },

  errorContent: {
    marginBottom: 15,
  },

  errorTitle: {
    color: C.white,
    fontSize: 15,
    fontWeight: '700',
  },

  errorMessage: {
    color: C.secondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },

  retryButton: {
    minHeight: 43,
    borderRadius: 8,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  retryText: {
    color: C.background,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },

  details: {
    paddingHorizontal: 18,
    paddingTop: 23,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
    gap: 8,
  },

  statusIndicator: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.secondary,
  },

  statusText: {
    color: C.secondary,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.3,
  },

  videoTitle: {
    color: C.white,
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700',
    letterSpacing: -0.4,
  },

  channelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    paddingBottom: 21,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },

  channelAvatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: C.elevated,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  channelInitial: {
    color: C.white,
    fontSize: 17,
    fontWeight: '700',
  },

  channelInformation: {
    flex: 1,
    marginLeft: 12,
  },

  channelName: {
    color: C.white,
    fontSize: 14,
    fontWeight: '600',
  },

  channelCaption: {
    color: C.muted,
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 5,
  },

  descriptionCard: {
    marginTop: 20,
    padding: 16,
    backgroundColor: C.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
  },

  descriptionHeading: {
    color: C.secondary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 12,
  },

  descriptionText: {
    color: '#D0D0D0',
    fontSize: 13,
    lineHeight: 22,
  },

  readMore: {
    color: C.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 14,
  },

  footer: {
    alignItems: 'center',
    marginTop: 35,
  },

  footerLine: {
    height: 1,
    width: '100%',
    backgroundColor: C.border,
    marginBottom: 22,
  },

  footerBrand: {
    color: C.white,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
  },

  footerTagline: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.2,
    marginTop: 8,
  },
});
