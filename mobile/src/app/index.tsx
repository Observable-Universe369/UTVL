
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Animated,
  Image,
  Linking,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const COLORS = {
  background: '#000000',
  surface: '#080808',
  text: '#FFFFFF',
  secondary: '#A1A1A1',
  muted: '#666666',
  border: '#202020',
};

const VIDEO_API =
  'https://utvl-edge-api.irraakfinance.workers.dev/api/videos?limit=20';

const CATEGORIES = [
  'For You',
  'Artificial Intelligence',
  'Science',
  'Technology',
  'Business',
  'Finance',
  'Mathematics',
  'Physics',
];

type Video = {
  video_id?: string;
  id?: string;
  title: string;
  description?: string;
  channel_name?: string;
  creator?: string;
  category?: string;
  thumbnail_url?: string;
  thumbnail?: string;
  source_url?: string;
  video_url?: string;
  url?: string;
  duration?: string | number;
  views?: string | number;
};

type FeedResponse = {
  success: boolean;
  videos: Video[];
};

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('For You');

  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollY = useRef(new Animated.Value(0)).current;

  const headerHeight = scrollY.interpolate({
    inputRange: [0, 130],
    outputRange: [190, 0],
    extrapolate: 'clamp',
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 90, 130],
    outputRange: [1, 0.2, 0],
    extrapolate: 'clamp',
  });

  const loadVideos = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      const response = await fetch(VIDEO_API);

      if (!response.ok) {
        throw new Error(`Feed request failed: ${response.status}`);
      }

      const data: FeedResponse = await response.json();

      if (!data.success || !Array.isArray(data.videos)) {
        throw new Error('Invalid video feed response.');
      }

      setVideos(data.videos);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load videos.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  const filteredVideos = useMemo(() => {
    return videos.filter((video) => {
      const title = (video.title || '').toLowerCase();
      const creator = (
        video.channel_name || video.creator || ''
      ).toLowerCase();

      const category = (video.category || '').toLowerCase();

      const matchesSearch =
        title.includes(search.toLowerCase()) ||
        creator.includes(search.toLowerCase());

      const selected = activeCategory.toLowerCase();

      const matchesCategory =
        activeCategory === 'For You' ||
        category.includes(selected) ||
        (selected === 'artificial intelligence' &&
          category.includes('ai'));

      return matchesSearch && matchesCategory;
    });
  }, [videos, search, activeCategory]);

  const openVideo = async (video: Video) => {
    const videoUrl =
      video.source_url ||
      video.video_url ||
      video.url;

    if (!videoUrl) {
      setError('This video does not have a playback URL.');
      return;
    }

    try {
      const supported = await Linking.canOpenURL(videoUrl);

      if (supported) {
        await Linking.openURL(videoUrl);
      } else {
        setError('Unable to open this video URL.');
      }
    } catch {
      setError('Video playback could not be opened.');
    }
  };

  const renderVideo = (video: Video, index: number) => {
    const thumbnail =
      video.thumbnail_url || video.thumbnail;

    const creator =
      video.channel_name || video.creator || 'UT-VL Creator';

    const id =
      video.video_id || video.id || String(index);

    return (
      <Pressable
        key={id}
        style={styles.videoCard}
        onPress={() => openVideo(video)}
      >
        <View style={styles.thumbnailContainer}>
          {thumbnail ? (
            <Image
              source={{ uri: thumbnail }}
              style={styles.thumbnail}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.thumbnailFallback}>
              <Text style={styles.fallbackText}>UT·VL</Text>
            </View>
          )}

          <View style={styles.playOverlay}>
            <Text style={styles.playSymbol}>▶</Text>
          </View>

          {video.duration != null && (
            <View style={styles.duration}>
              <Text style={styles.durationText}>
                {video.duration}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.videoInformation}>
          <View style={styles.videoText}>
            <Text style={styles.videoTitle} numberOfLines={2}>
              {video.title}
            </Text>

            <Text style={styles.creator} numberOfLines={1}>
              {creator}
              {video.views ? ` · ${video.views}` : ''}
            </Text>
          </View>

          <Text style={styles.moreText}>▶</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#000000"
      />

      <Animated.View
        style={[
          styles.collapsibleHeader,
          {
            height: headerHeight,
            opacity: headerOpacity,
          },
        ]}
      >
        <View style={styles.topBar}>
          <View>
            <Text style={styles.logo}>UT·VL</Text>
            <Text style={styles.tagline}>
              USE OF TIME FOR VALUE OF LIFE
            </Text>
          </View>

          <View style={styles.profileButton}>
            <Text style={styles.profileText}>U</Text>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Discover something valuable..."
            placeholderTextColor="#777777"
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Text style={styles.clearSearch}>✕</Text>
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryContainer}
        >
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;

            return (
              <Pressable
                key={category}
                onPress={() => setActiveCategory(category)}
                style={[
                  styles.category,
                  active && styles.activeCategory,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    active && styles.activeCategoryText,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feed}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadVideos(true)}
            tintColor="#FFFFFF"
          />
        }
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
      >
        <View style={styles.feedHeading}>
          <Text style={styles.sectionTitle}>
            {search.length > 0 ? 'Search Results' : 'Discover'}
          </Text>

          <Text style={styles.sectionSubtitle}>
            Knowledge worth your time.
          </Text>
        </View>

        {loading ? (
          <View style={styles.stateContainer}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text style={styles.stateText}>
              Loading your knowledge feed...
            </Text>
          </View>
        ) : error && videos.length === 0 ? (
          <View style={styles.stateContainer}>
            <Text style={styles.emptyTitle}>
              Unable to load videos
            </Text>
            <Text style={styles.emptySubtitle}>
              {error}
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={() => loadVideos()}
            >
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : filteredVideos.length > 0 ? (
          filteredVideos.map(renderVideo)
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              {videos.length === 0
                ? 'No videos available'
                : 'No videos found'}
            </Text>

            <Text style={styles.emptySubtitle}>
              {videos.length === 0
                ? 'Approved videos will appear here when available.'
                : 'Try another search or category.'}
            </Text>
          </View>
        )}

        {error && videos.length > 0 && (
          <Text style={styles.errorText}>{error}</Text>
        )}

        <View style={styles.endOfFeed}>
          <View style={styles.endLine} />
          <Text style={styles.endText}>UT·VL</Text>
          <View style={styles.endLine} />
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  collapsibleHeader: {
    overflow: 'hidden',
    backgroundColor: COLORS.background,
  },

  topBar: {
    height: 65,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  logo: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -1,
  },

  tagline: {
    color: COLORS.muted,
    fontSize: 8,
    letterSpacing: 1.1,
    marginTop: 2,
  },

  profileButton: {
    width: 38,
    height: 38,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },

  searchContainer: {
    height: 47,
    marginHorizontal: 16,
    marginTop: 5,
    marginBottom: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
  },

  searchIcon: {
    color: COLORS.text,
    fontSize: 25,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    height: '100%',
  },

  clearSearch: {
    color: COLORS.secondary,
    fontSize: 17,
    padding: 5,
  },

  categoryContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },

  category: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  activeCategory: {
    backgroundColor: COLORS.text,
    borderColor: COLORS.text,
  },

  categoryText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '500',
  },

  activeCategoryText: {
    color: COLORS.background,
    fontWeight: '700',
  },

  feed: {
    paddingBottom: 30,
  },

  feedHeading: {
    paddingHorizontal: 17,
    paddingTop: 13,
    paddingBottom: 16,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  sectionSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },

  videoCard: {
    marginBottom: 25,
  },

  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.surface,
    position: 'relative',
  },

  thumbnail: {
    width: '100%',
    height: '100%',
  },

  thumbnailFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  fallbackText: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '900',
  },

  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  playSymbol: {
    color: '#FFFFFF',
    fontSize: 27,
    textShadowColor: '#000000',
    textShadowRadius: 8,
  },

  duration: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: '#000000',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 4,
  },

  durationText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },

  videoInformation: {
    paddingHorizontal: 14,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  videoText: {
    flex: 1,
  },

  videoTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },

  creator: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 7,
  },

  moreText: {
    color: COLORS.text,
    fontSize: 15,
    paddingHorizontal: 8,
  },

  stateContainer: {
    paddingVertical: 75,
    paddingHorizontal: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stateText: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 15,
  },

  retryButton: {
    marginTop: 20,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 8,
  },

  retryText: {
    color: '#000000',
    fontWeight: '700',
    fontSize: 12,
  },

  errorText: {
    color: '#FF7777',
    fontSize: 11,
    textAlign: 'center',
    padding: 12,
  },

  emptyState: {
    paddingVertical: 80,
    alignItems: 'center',
    paddingHorizontal: 20,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
  },

  emptySubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },

  endOfFeed: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    gap: 15,
    paddingVertical: 25,
  },

  endLine: {
    height: 1,
    backgroundColor: COLORS.border,
    flex: 1,
  },

  endText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
});
