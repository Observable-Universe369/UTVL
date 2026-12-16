
import React, { useCallback, useEffect, useState } from 'react';

import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import {
  getSavedVideos,
  removeSavedVideo,
  subscribeSavedVideos,
  type SavedVideo,
} from '../../lib/saved-videos';

const C = {
  background: '#000000',
  surface: '#101010',
  border: '#252525',
  white: '#FFFFFF',
  muted: '#929292',
  error: '#FF7777',
};

export default function SavedScreen() {
  const [savedVideos, setSavedVideos] = useState<SavedVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const unsubscribe = subscribeSavedVideos((videos) => {
      if (active) setSavedVideos(videos);
    });

    getSavedVideos()
      .then((videos) => {
        if (active) {
          setSavedVideos(videos);
          setError(null);
        }
      })
      .catch(() => {
        if (active) setError('Unable to load your saved videos.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const openVideo = useCallback((video: SavedVideo) => {
    router.push({
      pathname: '/video',
      params: {
        id: video.id,
        title: video.title,
        channel: video.channel,
        description: video.description,
        thumbnail: video.thumbnail,
      },
    });
  }, []);

  const handleRemove = useCallback(async (id: string) => {
    if (removingId) return;

    setRemovingId(id);
    setError(null);

    try {
      await removeSavedVideo(id);
    } catch {
      setError('Unable to remove this video. Please try again.');
    } finally {
      setRemovingId(null);
    }
  }, [removingId]);

  const renderVideo = ({ item }: { item: SavedVideo }) => (
    <View style={styles.videoCard}>
      <Pressable
        style={styles.videoMain}
        onPress={() => openVideo(item)}
      >
        <Image
          source={{ uri: item.thumbnail }}
          style={styles.thumbnail}
        />

        <View style={styles.videoInfo}>
          <Text style={styles.videoTitle} numberOfLines={2}>
            {item.title}
          </Text>

          <Text style={styles.creator} numberOfLines={1}>
            {item.channel}
          </Text>

          <Text style={styles.savedLabel}>
            Saved video
          </Text>
        </View>
      </Pressable>

      <Pressable
        style={styles.removeButton}
        onPress={() => handleRemove(item.id)}
        disabled={removingId === item.id}
        accessibilityRole="button"
        accessibilityLabel={`Remove ${item.title} from saved videos`}
      >
        {removingId === item.id ? (
          <ActivityIndicator color={C.white} size="small" />
        ) : (
          <Text style={styles.removeText}>Remove</Text>
        )}
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      <View style={styles.header}>
        <Text style={styles.brand}>UT·VL</Text>
        <Text style={styles.label}>YOUR PERSONAL LIBRARY</Text>
      </View>

      <View style={styles.heading}>
        <Text style={styles.title}>Saved.</Text>
        <Text style={styles.subtitle}>
          Knowledge worth returning to.
        </Text>
        <Text style={styles.count}>
          {savedVideos.length} saved {savedVideos.length === 1 ? 'video' : 'videos'}
        </Text>
      </View>

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : null}

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={C.white} />
          <Text style={styles.loadingText}>Loading your library...</Text>
        </View>
      ) : savedVideos.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.iconCircle}>
            <Text style={styles.bookmark}>⌑</Text>
          </View>

          <Text style={styles.emptyTitle}>
            Your library starts here.
          </Text>

          <Text style={styles.emptyDescription}>
            Save videos from your feed to build
            your personal knowledge library.
          </Text>
        </View>
      ) : (
        <FlatList
          data={savedVideos}
          keyExtractor={(item) => item.id}
          renderItem={renderVideo}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
    paddingHorizontal: 19,
  },
  header: {
    paddingTop: 17,
  },
  brand: {
    color: C.white,
    fontSize: 25,
    fontWeight: '900',
  },
  label: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  heading: {
    marginTop: 43,
    marginBottom: 15,
  },
  title: {
    color: C.white,
    fontSize: 36,
    fontWeight: '900',
  },
  subtitle: {
    color: C.muted,
    fontSize: 13,
    marginTop: 8,
  },
  count: {
    color: C.muted,
    fontSize: 11,
    marginTop: 14,
  },
  list: {
    paddingBottom: 30,
  },
  videoCard: {
    marginTop: 13,
    padding: 10,
    backgroundColor: C.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  videoMain: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumbnail: {
    width: 115,
    height: 70,
    borderRadius: 7,
    backgroundColor: '#202020',
  },
  videoInfo: {
    flex: 1,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  videoTitle: {
    color: C.white,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
  },
  creator: {
    color: C.muted,
    fontSize: 10,
    marginTop: 6,
  },
  savedLabel: {
    color: C.muted,
    fontSize: 9,
    marginTop: 5,
  },
  removeButton: {
    alignSelf: 'flex-end',
    minWidth: 65,
    minHeight: 30,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 9,
    marginTop: 8,
  },
  removeText: {
    color: C.muted,
    fontSize: 11,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingBottom: 90,
  },
  iconCircle: {
    width: 65,
    height: 65,
    borderRadius: 33,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookmark: {
    color: C.white,
    fontSize: 32,
  },
  emptyTitle: {
    color: C.white,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 22,
  },
  emptyDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 10,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: C.muted,
    fontSize: 12,
    marginTop: 12,
  },
  error: {
    color: C.error,
    fontSize: 12,
    marginTop: 10,
  },
});
