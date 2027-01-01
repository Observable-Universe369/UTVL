
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import { router } from 'expo-router';

const API_URL = 'https://utvl-edge-api.irraakfinance.workers.dev';
const PAGE_SIZE = 20;

const C = {
  bg: '#0B0D10',
  surface: '#14171B',
  surface2: '#1B1F24',
  border: 'rgba(255,255,255,0.09)',
  white: '#F5F5F5',
  secondary: '#A1A1A1',
  muted: '#737780',
  black: '#08090B',
};

const CATEGORIES = [
  'All',
  'AI',
  'Science',
  'Technology',
  'Business',
  'Finance',
  'Mathematics',
  'Physics',
] as const;

type Category = (typeof CATEGORIES)[number];

type Video = {
  id: string;
  youtubeId: string;
  title: string;
  thumbnail: string;
  channel: string;
  duration: string;
  category: string;
  views: string;
};

type Session = {
  session_id: string;
};

type Preferences = {
  mood: string;
  situation: string;
  difficulty: string;
  goal: string;
  availableTime: string;
};

type ApiVideo = {
  id?: string | number;
  video_id?: string | number;
  youtube_id?: string;
  source_url?: string;
  video_url?: string;
  url?: string;
  title?: string;
  thumbnail_url?: string;
  thumbnail?: string;
  channel_title?: string;
  channel_name?: string;
  channel?: string;
  duration?: string | number;
  category?: string;
  view_count?: string | number;
};

type ApiResponse = {
  success?: boolean;
  videos?: ApiVideo[];
  recommendations?: ApiVideo[];
  results?: ApiVideo[];
  items?: ApiVideo[];
  session?: {
    id?: string;
    session_id?: string;
  };
  data?: {
    videos?: ApiVideo[];
    recommendations?: ApiVideo[];
    results?: ApiVideo[];
    session?: {
      id?: string;
      session_id?: string;
    };
  };
  has_more?: boolean;
  hasMore?: boolean;
  pagination?: {
    hasMore?: boolean;
    nextOffset?: number;
  };
  error?: string;
  message?: string;
};

const DEFAULT_PREFERENCES: Preferences = {
  mood: 'Curious',
  situation: 'Free time',
  difficulty: 'Beginner',
  goal: 'Discover knowledge',
  availableTime: '15 min',
};

function getYouTubeId(value?: string): string {
  if (!value) return '';

  const input = value.trim();

  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return input;
  }

  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match?.[1]) return match[1];
  }

  return '';
}

function normalizeVideo(video: ApiVideo): Video | null {
  const rawId =
    video.id?.toString() ||
    video.video_id?.toString() ||
    video.youtube_id ||
    '';

  const youtubeId =
    getYouTubeId(video.youtube_id) ||
    getYouTubeId(video.source_url) ||
    getYouTubeId(video.video_url) ||
    getYouTubeId(video.url) ||
    getYouTubeId(rawId);

  const id = rawId || youtubeId;

  if (!id) return null;

  return {
    id,
    youtubeId,
    title: video.title?.trim() || 'Untitled video',
    thumbnail:
      video.thumbnail_url ||
      video.thumbnail ||
      (youtubeId
        ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
        : ''),
    channel:
      video.channel_title ||
      video.channel_name ||
      video.channel ||
      'UT·VL',
    duration: video.duration?.toString() || '',
    category: video.category || 'Knowledge',
    views: video.view_count?.toString() || '',
  };
}

function getVideos(result: ApiResponse): ApiVideo[] {
  return (
    result.videos ??
    result.recommendations ??
    result.results ??
    result.items ??
    result.data?.videos ??
    result.data?.recommendations ??
    result.data?.results ??
    []
  );
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';
}

function formatViews(value: string): string {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) return '';

  if (number >= 1000000) {
    return `${(number / 1000000).toFixed(1)}M views`;
  }

  if (number >= 1000) {
    return `${(number / 1000).toFixed(1)}K views`;
  }

  return `${number} views`;
}

/* =====================================================
   VIDEO CARD
===================================================== */

const VideoCard = memo(
  ({
    video,
    onPress,
    compact,
  }: {
    video: Video;
    onPress: (video: Video) => void;
    compact: boolean;
  }) => {
    const [imageFailed, setImageFailed] = useState(false);

    const metadata = [
      video.channel,
      formatViews(video.views),
    ].filter(Boolean);

    return (
      <Pressable
        style={[
          styles.videoCard,
          compact && styles.videoCardCompact,
        ]}
        onPress={() => onPress(video)}
        android_ripple={{ color: '#30343A' }}
        accessibilityRole="button"
        accessibilityLabel={`Play ${video.title}`}
      >
        <View style={styles.thumbnailContainer}>
          {video.thumbnail && !imageFailed ? (
            <Image
              source={{ uri: video.thumbnail }}
              style={styles.thumbnail}
              resizeMode="cover"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <View style={styles.thumbnailFallback}>
              <Text style={styles.fallbackText}>UT·VL</Text>
              <Text style={styles.fallbackSubtext}>
                KNOWLEDGE
              </Text>
            </View>
          )}

          {!!video.duration && (
            <View style={styles.durationBadge}>
              <Text style={styles.durationText}>
                {video.duration}
              </Text>
            </View>
          )}

          <View style={styles.playIndicator}>
            <Text style={styles.playText}>▶</Text>
          </View>
        </View>

        <View style={styles.videoInformation}>
          <View style={styles.videoTextContainer}>
            <Text
              style={styles.videoTitle}
              numberOfLines={2}
            >
              {video.title}
            </Text>

            <Text
              style={styles.videoMetadata}
              numberOfLines={1}
            >
              {metadata.join('  ·  ')}
            </Text>

            <View style={styles.videoCategoryWrap}>
              <Text style={styles.videoCategory}>
                {video.category}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    );
  },
);

VideoCard.displayName = 'VideoCard';

/* =====================================================
   HOME SCREEN
===================================================== */

export default function HomeScreen() {
  const { width } = useWindowDimensions();

  const columns = width >= 1100 ? 3 : width >= 700 ? 2 : 1;
  const compact = columns > 1;

  const [videos, setVideos] = useState<Video[]>([]);
  const [session, setSession] = useState<Session | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<Category>('All');

  const [searchText, setSearchText] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');

  const offsetRef = useRef(0);
  const requestIdRef = useRef(0);
  const inFlightRef = useRef(false);
  const controllerRef = useRef<AbortController | null>(null);
  const pageSignaturesRef = useRef(new Set<string>());
  const videosRef = useRef<Video[]>([]);
  const mountedRef = useRef(true);

  const preferences = DEFAULT_PREFERENCES;

  useEffect(() => {
    videosRef.current = videos;
  }, [videos]);

  /* CLEANUP */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
      controllerRef.current?.abort();
    };
  }, []);

  /* UNIQUE VIDEOS */

  const uniqueVideos = useMemo(() => {
    const seen = new Set<string>();

    return videos.filter((video) => {
      if (seen.has(video.id)) return false;
      seen.add(video.id);
      return true;
    });
  }, [videos]);

  /* RECOMMENDATION REQUEST */

  const fetchRecommendations = useCallback(
    async (
      targetSession: Session | null,
      category: Category,
      search: string,
      reset: boolean,
    ) => {
      if (!targetSession?.session_id || !mountedRef.current) {
        return;
      }

      if (inFlightRef.current && !reset) return;

      if (reset) {
        controllerRef.current?.abort();
        inFlightRef.current = false;
      }

      const requestId = ++requestIdRef.current;
      const controller = new AbortController();

      controllerRef.current = controller;
      inFlightRef.current = true;

      const offset = reset ? 0 : offsetRef.current;

      if (reset) {
        offsetRef.current = 0;
        pageSignaturesRef.current.clear();

        videosRef.current = [];
        setVideos([]);
        setLoading(true);
        setLoadingMore(false);
        setHasMore(true);
        setError('');
      } else {
        setLoadingMore(true);
        setError('');
      }

      try {
        const params = new URLSearchParams({
          session_id: targetSession.session_id,
          limit: PAGE_SIZE.toString(),
          offset: offset.toString(),
        });

        if (category !== 'All') {
          params.set('category', category);
        }

        if (search.trim()) {
          params.set('search', search.trim());
        }

        const response = await fetch(
          `${API_URL}/api/recommendations?${params.toString()}`,
          {
            method: 'GET',
            signal: controller.signal,
            headers: {
              Accept: 'application/json',
            },
          },
        );

        if (!response.ok) {
          throw new Error(
            `Recommendations API returned HTTP ${response.status}.`,
          );
        }

        const result = (await response.json()) as ApiResponse;

        if (requestId !== requestIdRef.current) return;

        if (result.success === false || result.error) {
          throw new Error(
            result.error ||
              result.message ||
              'Recommendation service failed.',
          );
        }

        const rawVideos = getVideos(result);

        if (rawVideos.length === 0) {
          if (reset) {
            videosRef.current = [];
            setVideos([]);
          }

          setHasMore(false);
          return;
        }

        const normalized = rawVideos
          .map(normalizeVideo)
          .filter((video): video is Video => video !== null);

        if (normalized.length === 0) {
          setHasMore(false);
          return;
        }

        const signature = normalized
          .map((video) => video.id)
          .sort()
          .join('|');

        if (pageSignaturesRef.current.has(signature)) {
          setHasMore(false);
          return;
        }

        pageSignaturesRef.current.add(signature);

        const existing = new Set(
          reset
            ? []
            : videosRef.current.map((video) => video.id),
        );

        const additions = normalized.filter((video) => {
          if (existing.has(video.id)) return false;
          existing.add(video.id);
          return true;
        });

        const nextVideos = reset
          ? additions
          : [...videosRef.current, ...additions];

        videosRef.current = nextVideos;
        setVideos(nextVideos);

        const serverNextOffset =
          result.pagination?.nextOffset;

        offsetRef.current =
          typeof serverNextOffset === 'number'
            ? serverNextOffset
            : offset + rawVideos.length;

        const serverHasMore =
          result.pagination?.hasMore ??
          result.has_more ??
          result.hasMore;

        setHasMore(
          typeof serverHasMore === 'boolean'
            ? serverHasMore
            : rawVideos.length >= PAGE_SIZE,
        );
      } catch (fetchError) {
        if (
          requestId === requestIdRef.current &&
          !(
            fetchError instanceof Error &&
            fetchError.name === 'AbortError'
          )
        ) {
          setError(getErrorMessage(fetchError));
        }
      } finally {
        if (requestId === requestIdRef.current) {
          inFlightRef.current = false;
          controllerRef.current = null;

          if (mountedRef.current) {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
          }
        }
      }
    },
    [],
  );

  /* CREATE LEARNING SESSION */

  const createLearningSession = useCallback(
    async (currentPreferences: Preferences) => {
      controllerRef.current?.abort();

      const requestId = ++requestIdRef.current;
      const controller = new AbortController();

      controllerRef.current = controller;
      inFlightRef.current = true;

      setLoading(true);
      setLoadingMore(false);
      setError('');

      try {
        const response = await fetch(
          `${API_URL}/api/recommendations/sessions`,
          {
            method: 'POST',
            signal: controller.signal,
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              mood: currentPreferences.mood,
              situation: currentPreferences.situation,
              difficulty: currentPreferences.difficulty,
              goal: currentPreferences.goal,
              available_time_minutes:
                Number.parseInt(
                  currentPreferences.availableTime,
                  10,
                ) || 15,
            }),
          },
        );

        if (!response.ok) {
          throw new Error(
            `Learning session API returned HTTP ${response.status}.`,
          );
        }

        const result = (await response.json()) as ApiResponse;

        if (requestId !== requestIdRef.current) return;

        const sessionId =
          result.session?.session_id ??
          result.session?.id ??
          result.data?.session?.session_id ??
          result.data?.session?.id;

        if (!sessionId) {
          throw new Error(
            'The server did not return a valid learning session.',
          );
        }

        const newSession = { session_id: sessionId };

        setSession(newSession);

        inFlightRef.current = false;
        controllerRef.current = null;

        await fetchRecommendations(
          newSession,
          selectedCategory,
          appliedSearch,
          true,
        );
      } catch (sessionError) {
        if (
          requestId === requestIdRef.current &&
          !(
            sessionError instanceof Error &&
            sessionError.name === 'AbortError'
          )
        ) {
          setError(getErrorMessage(sessionError));
          setLoading(false);
          setLoadingMore(false);
          setRefreshing(false);
          inFlightRef.current = false;
          controllerRef.current = null;
        }
      }
    },
    [
      appliedSearch,
      fetchRecommendations,
      selectedCategory,
    ],
  );

  /* INITIALIZATION */

  useEffect(() => {
    void createLearningSession(DEFAULT_PREFERENCES);
    // Initial learning session is created once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* VIDEO NAVIGATION */

  const handleVideoPress = useCallback((video: Video) => {
    const videoId = video.youtubeId || video.id;

    if (!videoId) return;

    router.push({
      pathname: '/video',
      params: {
        id: videoId,
        title: video.title,
        channel: video.channel,
        thumbnail: video.thumbnail,
      },
    });
  }, []);

  /* SEARCH */

  const handleSearch = useCallback(() => {
    Keyboard.dismiss();

    const value = searchText.trim();

    if (value === appliedSearch) return;

    setAppliedSearch(value);

    void fetchRecommendations(
      session,
      selectedCategory,
      value,
      true,
    );
  }, [
    appliedSearch,
    fetchRecommendations,
    searchText,
    selectedCategory,
    session,
  ]);

  const clearSearch = useCallback(() => {
    setSearchText('');
    setAppliedSearch('');
    Keyboard.dismiss();

    void fetchRecommendations(
      session,
      selectedCategory,
      '',
      true,
    );
  }, [
    fetchRecommendations,
    selectedCategory,
    session,
  ]);

  /* CATEGORY */

  const handleCategoryPress = useCallback(
    (category: Category) => {
      if (category === selectedCategory) return;

      setSelectedCategory(category);

      void fetchRecommendations(
        session,
        category,
        appliedSearch,
        true,
      );
    },
    [
      appliedSearch,
      fetchRecommendations,
      selectedCategory,
      session,
    ],
  );

  /* REFRESH */

  const handleRefresh = useCallback(() => {
    if (!session) {
      void createLearningSession(preferences);
      return;
    }

    setRefreshing(true);

    void fetchRecommendations(
      session,
      selectedCategory,
      appliedSearch,
      true,
    );
  }, [
    appliedSearch,
    createLearningSession,
    fetchRecommendations,
    selectedCategory,
    session,
  ]);

  /* INFINITE SCROLL */

  const handleLoadMore = useCallback(() => {
    if (
      loading ||
      loadingMore ||
      inFlightRef.current ||
      !hasMore ||
      !session ||
      uniqueVideos.length === 0
    ) {
      return;
    }

    void fetchRecommendations(
      session,
      selectedCategory,
      appliedSearch,
      false,
    );
  }, [
    appliedSearch,
    fetchRecommendations,
    hasMore,
    loading,
    loadingMore,
    selectedCategory,
    session,
    uniqueVideos.length,
  ]);

  /* VIDEO GRID */

  const renderVideo = useCallback(
    ({ item }: { item: Video }) => (
      <View
        style={[
          styles.gridItem,
          compact && styles.gridItemCompact,
        ]}
      >
        <VideoCard
          video={item}
          onPress={handleVideoPress}
          compact={compact}
        />
      </View>
    ),
    [compact, handleVideoPress],
  );

  /* HEADER */

  const header = (
    <View>
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.brand}>UT·VL</Text>
          <Text style={styles.tagline}>
            USE OF TIME FOR VALUE OF LIFE
          </Text>
        </View>

        <Pressable
          style={styles.profileButton}
          onPress={() => router.push('/profile')}
          accessibilityRole="button"
          accessibilityLabel="Open profile"
        >
          <Text style={styles.profileInitial}>U</Text>
        </Pressable>
      </View>

      <View style={styles.hero}>
        <Text style={styles.eyebrow}>
          YOUR TIME. YOUR POTENTIAL.
        </Text>

        <Text style={styles.heading}>
          Discover ideas.
          {'\n'}
          <Text style={styles.headingSecondary}>
            Expand possibilities.
          </Text>
        </Text>

        <Text style={styles.subheading}>
          Knowledge worth spending your time on.
        </Text>
      </View>

      {/* SEARCH */}

      <View style={styles.searchOuter}>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Search knowledge, ideas, topics..."
            placeholderTextColor={C.muted}
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            accessibilityLabel="Search videos and topics"
          />

          {searchText.length > 0 && (
            <Pressable
              onPress={clearSearch}
              style={styles.clearButton}
              accessibilityLabel="Clear search"
            >
              <Text style={styles.clearText}>×</Text>
            </Pressable>
          )}

          <Pressable
            style={styles.searchButton}
            onPress={handleSearch}
            accessibilityRole="button"
            accessibilityLabel="Submit search"
          >
            <Text style={styles.searchButtonText}>↗</Text>
          </Pressable>
        </View>
      </View>

      {/* CATEGORIES */}

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionEyebrow}>
            EXPLORE
          </Text>
          <Text style={styles.sectionTitle}>
            Your interests
          </Text>
        </View>

        <Text style={styles.sectionHint}>
          SELECT A TOPIC
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesList}
        keyboardShouldPersistTaps="handled"
      >
        {CATEGORIES.map((item) => {
          const active = selectedCategory === item;

          return (
            <Pressable
              key={item}
              onPress={() => handleCategoryPress(item)}
              style={[
                styles.categoryButton,
                active && styles.categoryButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  active && styles.categoryTextSelected,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* FEED TITLE */}

      <View style={styles.feedHeader}>
        <View style={styles.feedHeadingText}>
          <Text style={styles.sectionEyebrow}>
            CURATED FOR YOUR TIME
          </Text>

          <Text style={styles.feedTitle}>
            {appliedSearch
              ? 'Search results'
              : selectedCategory === 'All'
                ? 'Recommended'
                : selectedCategory}
          </Text>

          <Text style={styles.feedDescription}>
            {appliedSearch
              ? `Results for "${appliedSearch}"`
              : 'Discover something worth learning.'}
          </Text>
        </View>

        {uniqueVideos.length > 0 && (
          <View style={styles.countPill}>
            <Text style={styles.countText}>
              {uniqueVideos.length}
            </Text>
          </View>
        )}
      </View>

      {/* INITIAL LOADING */}

      {loading && uniqueVideos.length === 0 && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={C.white} />
          <Text style={styles.loadingText}>
            Preparing your learning feed...
          </Text>
        </View>
      )}

      {/* ERROR */}

      {!loading && error.length > 0 && uniqueVideos.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEyebrow}>
            CONNECTION ISSUE
          </Text>

          <Text style={styles.emptyTitle}>
            Your feed isn't ready.
          </Text>

          <Text style={styles.emptyDescription}>
            {error}
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => {
              if (session) {
                void fetchRecommendations(
                  session,
                  selectedCategory,
                  appliedSearch,
                  true,
                );
              } else {
                void createLearningSession(preferences);
              }
            }}
          >
            <Text style={styles.retryText}>
              Try again ↗
            </Text>
          </Pressable>
        </View>
      )}

      {/* EMPTY RESULTS */}

      {!loading &&
        !error &&
        uniqueVideos.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEyebrow}>
              NOTHING HERE YET
            </Text>

            <Text style={styles.emptyTitle}>
              No videos found.
            </Text>

            <Text style={styles.emptyDescription}>
              Try another category or search term.
            </Text>

            <Pressable
              onPress={clearSearch}
              style={styles.resetButton}
            >
              <Text style={styles.resetText}>
                Clear search
              </Text>
            </Pressable>
          </View>
        )}

      {/* NON-BLOCKING ERROR */}

      {!loading && error.length > 0 && uniqueVideos.length > 0 && (
        <View style={styles.inlineError}>
          <Text style={styles.inlineErrorText}>
            Couldn't load more videos. Your existing feed is still available.
          </Text>

          <Pressable
            onPress={() =>
              void fetchRecommendations(
                session,
                selectedCategory,
                appliedSearch,
                false,
              )
            }
          >
            <Text style={styles.inlineRetry}>Retry</Text>
          </Pressable>
        </View>
      )}
    </View>
  );

  /* FOOTER */

  const footer = (
    <View style={styles.footer}>
      {loadingMore ? (
        <>
          <ActivityIndicator color={C.white} />
          <Text style={styles.loadingText}>
            Discovering more...
          </Text>
        </>
      ) : !hasMore && uniqueVideos.length > 0 ? (
        <Text style={styles.endText}>
          You've reached the end of this collection.
        </Text>
      ) : null}
    </View>
  );

  /* SCREEN */

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={C.bg}
      />

      <FlatList
        key={`feed-${columns}`}
        data={uniqueVideos}
        keyExtractor={(item) => item.id}
        renderItem={renderVideo}
        numColumns={columns}
        columnWrapperStyle={
          compact ? styles.columnWrapper : undefined
        }
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        contentContainerStyle={styles.feedContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        removeClippedSubviews={false}
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        windowSize={7}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={C.white}
            colors={[C.white]}
            progressBackgroundColor={C.surface}
          />
        }
      />
    </SafeAreaView>
  );
}

/* =====================================================
   DESIGN SYSTEM
===================================================== */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.bg,
  },

  feedContent: {
    paddingBottom: 35,
    flexGrow: 1,
  },

  topHeader: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 23,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brand: {
    color: C.white,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 2,
  },

  tagline: {
    color: C.muted,
    fontSize: 8,
    marginTop: 5,
    letterSpacing: 1.5,
    fontWeight: '600',
  },

  profileButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileInitial: {
    color: C.white,
    fontSize: 15,
    fontWeight: '700',
  },

  hero: {
    paddingHorizontal: 22,
    paddingTop: 15,
    paddingBottom: 27,
  },

  eyebrow: {
    color: C.secondary,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2.1,
    marginBottom: 16,
  },

  heading: {
    color: C.white,
    fontSize: 35,
    lineHeight: 43,
    fontWeight: '800',
    letterSpacing: -1.5,
  },

  headingSecondary: {
    color: '#92959B',
    fontWeight: '500',
  },

  subheading: {
    color: C.secondary,
    fontSize: 13,
    marginTop: 13,
    lineHeight: 20,
  },

  searchOuter: {
    paddingHorizontal: 20,
    marginBottom: 35,
  },

  searchContainer: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
  },

  searchIcon: {
    color: C.secondary,
    fontSize: 25,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    color: C.white,
    fontSize: 12,
    paddingVertical: 12,
    minWidth: 0,
  },

  clearButton: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  clearText: {
    color: C.secondary,
    fontSize: 22,
  },

  searchButton: {
    width: 37,
    height: 37,
    marginLeft: 7,
    borderRadius: 11,
    backgroundColor: C.surface2,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchButtonText: {
    color: C.white,
    fontSize: 18,
  },

  sectionHeader: {
    paddingHorizontal: 22,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },

  sectionEyebrow: {
    color: C.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.7,
    marginBottom: 7,
  },

  sectionTitle: {
    color: C.white,
    fontSize: 20,
    fontWeight: '700',
  },

  sectionHint: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.1,
  },

  categoriesList: {
    paddingHorizontal: 20,
    paddingBottom: 31,
    gap: 9,
  },

  categoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 24,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },

  categoryButtonSelected: {
    backgroundColor: '#F0F0F0',
    borderColor: '#F0F0F0',
  },

  categoryText: {
    color: C.secondary,
    fontSize: 11,
    fontWeight: '600',
  },

  categoryTextSelected: {
    color: C.black,
  },

  feedHeader: {
    paddingHorizontal: 22,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  feedHeadingText: {
    flex: 1,
    minWidth: 0,
  },

  feedTitle: {
    color: C.white,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.8,
  },

  feedDescription: {
    color: C.secondary,
    fontSize: 11,
    marginTop: 7,
  },

  countPill: {
    minWidth: 36,
    height: 31,
    paddingHorizontal: 9,
    borderRadius: 18,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  countText: {
    color: C.secondary,
    fontSize: 11,
    fontWeight: '700',
  },

  columnWrapper: {
    paddingHorizontal: 14,
    gap: 14,
  },

  gridItem: {
    width: '100%',
  },

  gridItemCompact: {
    flex: 1,
    minWidth: 0,
  },

  videoCard: {
    marginHorizontal: 16,
    marginBottom: 27,
  },

  videoCardCompact: {
    marginHorizontal: 0,
    marginBottom: 25,
  },

  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#17191D',
    borderWidth: 1,
    borderColor: C.border,
  },

  thumbnail: {
    width: '100%',
    height: '100%',
  },

  thumbnailFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#17191D',
  },

  fallbackText: {
    color: C.secondary,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2,
  },

  fallbackSubtext: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 2,
    marginTop: 5,
  },

  durationBadge: {
    position: 'absolute',
    right: 9,
    bottom: 9,
    backgroundColor: 'rgba(0,0,0,0.82)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  durationText: {
    color: C.white,
    fontSize: 9,
    fontWeight: '700',
  },

  playIndicator: {
    position: 'absolute',
    width: 37,
    height: 37,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.38)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    top: '50%',
    marginTop: -18,
  },

  playText: {
    color: C.white,
    fontSize: 12,
    marginLeft: 2,
  },

  videoInformation: {
    flexDirection: 'row',
    paddingTop: 12,
  },

  videoTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  videoTitle: {
    color: C.white,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    letterSpacing: -0.2,
  },

  videoMetadata: {
    color: C.secondary,
    fontSize: 10,
    marginTop: 7,
  },

  videoCategoryWrap: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
    backgroundColor: C.surface,
  },

  videoCategory: {
    color: C.muted,
    fontSize: 9,
    letterSpacing: 0.3,
  },

  loadingContainer: {
    paddingVertical: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: C.secondary,
    fontSize: 11,
    marginTop: 12,
  },

  emptyContainer: {
    marginHorizontal: 20,
    paddingHorizontal: 22,
    paddingVertical: 31,
    alignItems: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 17,
  },

  emptyEyebrow: {
    color: C.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.7,
    marginBottom: 12,
  },

  emptyTitle: {
    color: C.white,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },

  emptyDescription: {
    color: C.secondary,
    fontSize: 11,
    lineHeight: 19,
    marginTop: 10,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: '#EEEEEE',
    borderRadius: 12,
    paddingHorizontal: 23,
    paddingVertical: 13,
    marginTop: 22,
  },

  retryText: {
    color: C.black,
    fontWeight: '700',
    fontSize: 11,
  },

  resetButton: {
    marginTop: 17,
    padding: 8,
  },

  resetText: {
    color: C.white,
    fontSize: 12,
    fontWeight: '700',
  },

  inlineError: {
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 13,
    backgroundColor: C.surface,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  inlineErrorText: {
    flex: 1,
    color: C.secondary,
    fontSize: 10,
    lineHeight: 16,
    marginRight: 10,
  },

  inlineRetry: {
    color: C.white,
    fontSize: 11,
    fontWeight: '700',
  },

  footer: {
    minHeight: 35,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  endText: {
    color: C.muted,
    fontSize: 10,
    letterSpacing: 0.3,
  },
});
