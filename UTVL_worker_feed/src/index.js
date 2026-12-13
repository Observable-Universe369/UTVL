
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
  error: '#FF7777',
};

const API_BASE =
  'https://utvl-edge-api.irraakfinance.workers.dev/api/videos';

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

const GOALS = [
  'Explore',
  'Understand a concept',
  'Build a Project',
  'Learn a new Skill',
  'Career Development',
  'Research a Topic',
];

const DURATIONS = [
  { label: 'Any length', value: 'any' },
  { label: 'Under 5 min', value: 'under_5' },
  { label: '5–15 min', value: '5_15' },
  { label: '15–30 min', value: '15_30' },
  { label: '30–60 min', value: '30_60' },
  { label: '60+ min', value: 'over_60' },
];

type Video = {
  video_id: string;
  source?: string;
  source_url: string;
  title: string;
  published_at?: string;
  description?: string;
  category?: string;
  topics?: string[] | Record<string, unknown>;
  language?: string;
  channel_name?: string;
  thumbnail_url?: string;
  duration_seconds?: number | null;
  usefulness_score?: number;
  quality_score?: number;
  relevance_score?: number;
  featured?: boolean;
};

type FeedResponse = {
  success: boolean;
  service?: string;
  count?: number;
  filters?: {
    search: string;
    category: string;
    goal: string;
    duration: string;
  };
  videos: Video[];
  error?: string;
};

function formatDuration(seconds?: number | null): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) {
    return '';
  }

  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const remainingSeconds = total % 60;

  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}:${String(remainingMinutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  }

  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

function buildFeedUrl(
  search: string,
  category: string,
  goal: string,
  duration: string,
): string {
  const params = [
    'limit=20',
  ];

  if (search.trim()) {
    params.push(`q=${encodeURIComponent(search.trim())}`);
  }

  if (category && category !== 'For You') {
    params.push(`category=${encodeURIComponent(category)}`);
  }

  if (goal) {
    params.push(`goal=${encodeURIComponent(goal)}`);
  }

  if (duration !== 'any') {
    params.push(`duration=${encodeURIComponent(duration)}`);
  }

  return `${API_BASE}?${params.join('&')}`;
}

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('For You');
  const [activeGoal, setActiveGoal] = useState('');
  const [activeDuration, setActiveDuration] = useState('any');

  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestId = useRef(0);
  const scrollY = useRef(new Animated.Value(0)).current;

  const headerHeight = scrollY.interpolate({
    inputRange: [0, 260],
    outputRange: [310, 0],
    extrapolate: 'clamp',
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 180, 260],
    outputRange: [1, 0.2, 0],
    extrapolate: 'clamp',
  });

  const feedUrl = useMemo(
    () =>
      buildFeedUrl(
        search,
        activeCategory,
        activeGoal,
        activeDuration,
      ),
    [search, activeCategory, activeGoal, activeDuration],
  );

  const loadVideos = useCallback(
    async (isRefresh = false) => {
      const currentRequest = ++requestId.current;

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const response = await fetch(feedUrl, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`Feed request failed (${response.status}).`);
        }

        const data: FeedResponse = await response.json();

        if (
          !data ||
          data.success !== true ||
          !Array.isArray(data.videos)
        ) {
          throw new Error(
            data?.error || 'The server returned an invalid video feed.',
          );
        }

        if (currentRequest !== requestId.current) {
          return;
        }

        const validVideos = data.videos.filter(
          (video) =>
            video &&
            typeof video.video_id === 'string' &&
            typeof video.title === 'string' &&
            typeof video.source_url === 'string',
        );

        setVideos(validVideos);
      } catch (err) {
        if (currentRequest !== requestId.current) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load videos.',
        );
      } finally {
        if (currentRequest === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [feedUrl],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadVideos();
    }, search.trim() ? 400 : 150);

    return () => clearTimeout(timer);
  }, [loadVideos, search]);

  const openVideo = useCallback(async (video: Video) => {
    const videoUrl = video.source_url;

    if (!videoUrl) {
      setError('This video does not have a playback URL.');
      return;
    }

    if (!/^https?:\/\//i.test(videoUrl)) {
      setError('This video has an invalid playback URL.');
      return;
    }

    try {
      const supported = await Linking.canOpenURL(videoUrl);

      if (!supported) {
        setError('Unable to open this video URL.');
        return;
      }

      await Linking.openURL(videoUrl);
    } catch {
      setError('Video playback could not be opened.');
    }
  }, []);

  const renderFilter = (
    label: string,
    selected: boolean,
    onPress: () => void,
  ) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={[
        styles.filterChip,
        selected && styles.activeFilterChip,
      ]}
    >
      <Text
        style={[
          styles.filterText,
          selected && styles.activeFilterText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  const renderVideo = (video: Video) => {
    const duration = formatDuration(video.duration_seconds);

    return (
      <Pressable
        key={video.video_id}
        style={styles.videoCard}
        onPress={() => openVideo(video)}
      >
        <View style={styles.thumbnailContainer}>
          {video.thumbnail_url ? (
            <Image
              source={{ uri: video.thumbnail_url }}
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

          {!!duration && (
            <View style={styles.duration}>
              <Text style={styles.durationText}>{duration}</Text>
            </View>
          )}
        </View>

        <View style={styles.videoInformation}>
          <View style={styles.videoText}>
            <Text style={styles.videoTitle} numberOfLines={2}>
              {video.title}
            </Text>

            <Text style={styles.creator} numberOfLines={1}>
              {video.channel_name || 'UT-VL Creator'}
              {video.category ? ` · ${video.category}` : ''}
            </Text>
          </View>

          {video.featured && (
            <Text style={styles.featuredLabel}>FEATURED</Text>
          )}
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
            autoCapitalize="none"
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch({} as string)}>
              <Text style={styles.clearSearch}>✕</Text>
            </Pressable>
          )}
        </View>

        <Text style={styles.filterHeading}>CATEGORIES</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {CATEGORIES.map((category) =>
            renderFilter(
              category,
              activeCategory === category,
              () => setActiveCategory(category),
            ),
          )}
        </ScrollView>

        <Text style={styles.filterHeading}>LEARNING GOAL</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {renderFilter('No goal', !activeGoal, () => setActiveGoal(''))}

          {GOALS.map((goal) =>
            renderFilter(
              goal,
              activeGoal === goal,
              () => setActiveGoal(goal),
            ),
          )}
        </ScrollView>

        <Text style={styles.filterHeading}>VIDEO LENGTH</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {DURATIONS.map((duration) =>
            renderFilter(
              duration.label,
              activeDuration === duration.value,
              () => setActiveDuration(duration.value),
            ),
          )}
        </ScrollView>
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feed}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadVideos(true)}
            tintColor="#FFFFFF"
          />
        }
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
      >
        <View style={styles.feedHeading}>
          <Text style={styles.sectionTitle}>
            {search.trim() ? 'Search Results' : 'Discover'}
          </Text>

          <Text style={styles.sectionSubtitle}>
            Knowledge worth your time.
          </Text>
        </View>

        {loading && videos.length === 0 ? (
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

            <Text style={styles.emptySubtitle}>{error}</Text>

            <Pressable
              style={styles.retryButton}
              onPress={() => loadVideos()}
            >
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : videos.length > 0 ? (
          <>
            {videos.map(renderVideo)}

            {loading && (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
                style={styles.refreshIndicator}
              />
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              No videos available
            </Text>

            <Text style={styles.emptySubtitle}>
              Approved videos matching your filters will appear here.
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={() => {
                setSearch('');
                setActiveCategory('For You');
                setActiveGoal('');
                setActiveDuration('any');
              }}
            >
              <Text style={styles.retryText}>Clear filters</Text>
            </Pressable>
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
    height: 58,
    paddingHorizontal: 18,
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
    width: 36,
    height: 36,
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
    height: 43,
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 9,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },

  searchIcon: {
    color: COLORS.text,
    fontSize: 24,
    marginRight: 9,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    height: '100%',
  },

  clearSearch: {
    color: COLORS.secondary,
    fontSize: 17,
    padding: 5,
  },

  filterHeading: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    paddingHorizontal: 17,
    marginTop: 3,
    marginBottom: 5,
  },

  filterContainer: {
    paddingHorizontal: 15,
    paddingBottom: 8,
    gap: 7,
  },

  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  activeFilterChip: {
    backgroundColor: COLORS.text,
    borderColor: COLORS.text,
  },

  filterText: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '500',
  },

  activeFilterText: {
    color: COLORS.background,
    fontWeight: '700',
  },

  feed: {
    paddingBottom: 30,
  },

  feedHeading: {
    paddingHorizontal: 17,
    paddingTop: 14,
    paddingBottom: 15,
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
    marginBottom: 24,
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
    paddingTop: 11,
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
    marginTop: 6,
  },

  featuredLabel: {
    color: COLORS.secondary,
    fontSize: 8,
    fontWeight: '700',
    marginLeft: 8,
  },

  stateContainer: {
    paddingVertical: 70,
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
    marginTop: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },

  retryText: {
    color: '#000000',
    fontWeight: '700',
    fontSize: 12,
  },

  errorText: {
    color: COLORS.error,
    fontSize: 11,
    textAlign: 'center',
    padding: 12,
  },

  emptyState: {
    paddingVertical: 75,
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

  refreshIndicator: {
    marginVertical: 18,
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
