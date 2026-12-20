
import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';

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
import {
  router,
  useLocalSearchParams,
} from 'expo-router';

import YouTubePlayer from './youtube_player';

import {
  isVideoSaved,
  saveVideo,
  removeSavedVideo,
  subscribeSavedVideos,
  type SavedVideo,
} from '../lib/saved-videos';

const C = {
  background: '#000000',
  surface: '#101010',
  text: '#FFFFFF',
  secondary: '#A1A1A1',
  muted: '#666666',
  border: '#252525',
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
    thumbnail?: string;
  }>();

  const videoId =
    typeof params.id === 'string' ? params.id : '';

  const title =
    typeof params.title === 'string' && params.title.trim()
      ? params.title
      : 'Untitled video';

  const channel =
    typeof params.channel === 'string' && params.channel.trim()
      ? params.channel
      : 'Unknown creator';

  const description =
    typeof params.description === 'string'
      ? params.description
      : '';

  const thumbnail =
    typeof params.thumbnail === 'string' && params.thumbnail
      ? params.thumbnail
      : `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  const [playerReady, setPlayerReady] = useState(false);
  const [playerError, setPlayerError] =
    useState<string | null>(null);

  const [playerState, setPlayerState] =
    useState<PlayerState>('unstarted');

  const [retryCount, setRetryCount] = useState(0);

  const [descriptionExpanded, setDescriptionExpanded] =
    useState(false);

  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] =
    useState<string | null>(null);

  // Synchronize saved status with the persistent library.

  useEffect(() => {
    let active = true;

    setSaved(false);
    setSaveError(null);

    if (!videoId) {
      return () => {
        active = false;
      };
    }

    const unsubscribe = subscribeSavedVideos((videos) => {
      if (!active) return;

      setSaved(
        videos.some((video) => video.id === videoId)
      );
    });

    isVideoSaved(videoId)
      .then((result) => {
        if (active) setSaved(result);
      })
      .catch(() => {
        if (active) {
          setSaveError('Unable to check saved status.');
        }
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [videoId]);

  // Navigation.

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  }, []);

  // Player lifecycle.

  const retryPlayback = useCallback(() => {
    setPlayerReady(false);
    setPlayerError(null);
    setPlayerState('unstarted');

    setRetryCount((count) => count + 1);
  }, []);

  const handlePlayerReady = useCallback(() => {
    setPlayerReady(true);
    setPlayerError(null);
  }, []);

  const handlePlayerStateChange = useCallback(
    (state: PlayerState) => {
      setPlayerState(state);
    },
    []
  );

  const handlePlayerError = useCallback(
    (error: unknown) => {
      setPlayerReady(false);

      setPlayerError(
        typeof error === 'string'
          ? error
          : 'Unable to play this video. Please try again.'
      );
    },
    []
  );

  // Save / remove video.

  const toggleSaved = useCallback(async () => {
    if (!videoId || saving) return;

    setSaving(true);
    setSaveError(null);

    try {
      if (saved) {
        await removeSavedVideo(videoId);
      } else {
        await saveVideo({
          id: videoId,
          title,
          channel,
          description,
          thumbnail,
        });
      }
    } catch {
      setSaveError(
        'Could not update your saved videos. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }, [
    videoId,
    saving,
    saved,
    title,
    channel,
    description,
    thumbnail,
  ]);

  const statusLabel = playerError
    ? 'Playback error'
    : !playerReady
      ? 'Preparing video'
      : playerState.charAt(0).toUpperCase() +
        playerState.slice(1);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}

      <View style={styles.header}>
        <Pressable
          onPress={goBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <Text style={styles.headerTitle}>UT·VL</Text>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* VIDEO PLAYER */}

        <View style={styles.playerContainer}>
          {videoId ? (
            <YouTubePlayer
              key={`${videoId}-${retryCount}`}
              videoId={videoId}
              onReady={handlePlayerReady}
              onStateChange={handlePlayerStateChange}
              onError={handlePlayerError}
            />
          ) : (
            <View style={styles.playerMessage}>
              <Text style={styles.errorTitle}>
                Video unavailable
              </Text>

              <Text style={styles.errorText}>
                A valid video ID was not provided.
              </Text>
            </View>
          )}

          {!playerReady && !playerError && videoId ? (
            <View
              pointerEvents="none"
              style={styles.loadingOverlay}
            >
              <ActivityIndicator
                size="large"
                color="#FFFFFF"
              />

              <Text style={styles.loadingText}>
                Preparing video...
              </Text>
            </View>
          ) : null}
        </View>

        {/* VIDEO INFORMATION */}

        <View style={styles.content}>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                playerError
                  ? styles.errorDot
                  : playerReady
                    ? styles.readyDot
                    : styles.loadingDot,
              ]}
            />

            <Text style={styles.statusText}>
              {statusLabel}
            </Text>
          </View>

          {/* PLAYBACK ERROR */}

          {playerError ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorTitle}>
                Playback failed
              </Text>

              <Text style={styles.errorText}>
                {playerError}
              </Text>

              <Pressable
                style={styles.retryButton}
                onPress={retryPlayback}
              >
                <Text style={styles.retryText}>
                  Try again
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* TITLE */}

          <Text style={styles.title}>
            {title}
          </Text>

          <Text style={styles.channel}>
            {channel}
          </Text>

          {/* SAVE BUTTON */}

          <Pressable
            style={[
              styles.saveButton,
              saved && styles.savedButton,
              saving && styles.disabledButton,
            ]}
            onPress={toggleSaved}
            disabled={saving || !videoId}
            accessibilityRole="button"
            accessibilityLabel={
              saved
                ? 'Remove from saved videos'
                : 'Save video'
            }
          >
            {saving ? (
              <ActivityIndicator
                color="#FFFFFF"
                size="small"
              />
            ) : (
              <Text style={styles.saveButtonText}>
                {saved ? '✓  Saved' : '+  Save video'}
              </Text>
            )}
          </Pressable>

          {saveError ? (
            <Text style={styles.saveError}>
              {saveError}
            </Text>
          ) : null}

          {/* DESCRIPTION */}

          {description ? (
            <View style={styles.descriptionContainer}>
              <Text style={styles.sectionTitle}>
                About this video
              </Text>

              <Text
                style={styles.description}
                numberOfLines={
                  descriptionExpanded ? undefined : 4
                }
              >
                {description}
              </Text>

              {description.length > 180 ? (
                <Pressable
                  onPress={() =>
                    setDescriptionExpanded(
                      (expanded) => !expanded
                    )
                  }
                >
                  <Text style={styles.expandText}>
                    {descriptionExpanded
                      ? 'Show less'
                      : 'Read more'}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },

  header: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },

  backText: {
    color: C.text,
    fontSize: 34,
    lineHeight: 38,
  },

  headerTitle: {
    color: C.text,
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },

  headerSpacer: {
    flex: 1,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 32,
  },

  playerContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#080808',
    overflow: 'hidden',
    justifyContent: 'center',
  },

  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#080808',
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: C.secondary,
    marginTop: 12,
    fontSize: 13,
  },

  playerMessage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 20,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 8,
  },

  readyDot: {
    backgroundColor: '#FFFFFF',
  },

  loadingDot: {
    backgroundColor: '#666666',
  },

  errorDot: {
    backgroundColor: '#FF5555',
  },

  statusText: {
    color: C.secondary,
    fontSize: 12,
  },

  title: {
    color: C.text,
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 29,
    marginBottom: 10,
  },

  channel: {
    color: C.secondary,
    fontSize: 14,
    marginBottom: 18,
  },

  saveButton: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    marginBottom: 12,
  },

  savedButton: {
    backgroundColor: '#202020',
    borderColor: '#555555',
  },

  disabledButton: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: C.text,
    fontSize: 14,
    fontWeight: '600',
  },

  saveError: {
    color: C.error,
    fontSize: 12,
    marginBottom: 12,
  },

  descriptionContainer: {
    backgroundColor: C.surface,
    borderRadius: 14,
    padding: 16,
    marginTop: 8,
  },

  sectionTitle: {
    color: C.text,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },

  description: {
    color: C.secondary,
    fontSize: 14,
    lineHeight: 22,
  },

  expandText: {
    color: C.text,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
  },

  errorContainer: {
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 18,
  },

  errorTitle: {
    color: C.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },

  errorText: {
    color: C.secondary,
    fontSize: 13,
    lineHeight: 20,
  },

  retryButton: {
    alignSelf: 'flex-start',
    marginTop: 14,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 9,
  },

  retryText: {
    color: '#000000',
    fontSize: 13,
    fontWeight: '700',
  },
});
