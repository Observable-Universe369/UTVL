
import React, {
  memo,
  useCallback,
  useEffect,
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
  bg: '#090A0C',
  surface: '#121417',
  surface2: '#191C20',
  surface3: '#22262B',
  border: 'rgba(255,255,255,0.09)',
  white: '#F5F6F7',
  secondary: '#A1A5AC',
  muted: '#717780',
  black: '#090A0C',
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
];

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

type Session = {
  session_id: string;
};

const PREFERENCES = {
  mood: 'Curious',
  situation: 'Free time',
  difficulty: 'Beginner',
  goal: 'Discover knowledge',
  availableTime: '15 min',
};

function getYouTubeId(value?: string): string {
  if (!value) return '';

  const input = value.trim();

  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;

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

function formatViews(value: string): string {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) return '';
  if (number >= 1000000) return `${(number / 1000000).toFixed(1)}M views`;
  if (number >= 1000) return `${(number / 1000).toFixed(1)}K views`;

  return `${number} views`;
}

/* VIDEO CARD */

const VideoCard = memo(
  ({
    video,
    onPress,
  }: {
    video: Video;
    onPress: (video: Video) => void;
  }) => {
    const [imageFailed, setImageFailed] = useState(false);

    const metadata = [
      video.channel,
      formatViews(video.views),
    ].filter(Boolean);

    return (
      <Pressable
        style={styles.videoCard}
        onPress={() => onPress(video)}
        android_ripple={{ color: '#30343A' }}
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
              <Text style={styles.fallbackBrand}>UT·VL</Text>
              <Text style={styles.fallbackLabel}>
                KNOWLEDGE WITHOUT LIMITS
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
          <View style={styles.channelAvatar}>
            <Text style={styles.channelAvatarText}>
              {video.channel.charAt(0).toUpperCase()}
            </Text>
          </View>

          <View style={styles.videoTextContainer}>
            <Text style={styles.videoTitle} numberOfLines={2}>
              {video.title}
            </Text>

            <Text style={styles.videoMetadata} numberOfLines={1}>
              {metadata.join('  ·  ')}
            </Text>

            <View style={styles.videoCategoryWrap}>
              <Text style={styles.videoCategory}>
                {video.category}
              </Text>
            </View>
          </View>

          <Text style={styles.moreIcon}>⋮</Text>
        </View>
      </Pressable>
    );
  },
);

VideoCard.displayName = 'VideoCard';

/* HOME SCREEN */

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const columns = width >= 1100 ? 3 : width >= 700 ? 2 : 1;

  const [videos, setVideos] = useState<Video[]>([]);
  const [session, setSession] = useState<Session | null>(null);

  const [selectedCategory, setSelectedCategory] = useState('All');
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

  useEffect(() => {
    videosRef.current = videos;
  }, [videos]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
      controllerRef.current?.abort();
    };
  }, []);

  /* FETCH RECOMMENDATIONS */

  const fetchRecommendations = useCallback(
    async (
      targetSession: Session,
      category: string,
      search: string,
      reset: boolean,
    ) => {
      if (!targetSession?.session_id || !mountedRef.current) return;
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

        if (category !== 'All') params.set('category', category);
        if (search.trim()) params.set('search', search.trim());

        const response = await fetch(
          `${API_URL}/api/recommendations?${params.toString()}`,
          {
            method: 'GET',
            signal: controller.signal,
            headers: { Accept: 'application/json' },
          },
        );

        if (!response.ok) {
          throw new Error(`Recommendations API: HTTP ${response.status}`);
        }

        const result = (await response.json()) as ApiResponse;

        if (requestId !== requestIdRef.current) return;

        if (result.success === false || result.error) {
          throw new Error(
            result.error || result.message || 'Recommendation request failed.',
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
          reset ? [] : videosRef.current.map((video) => video.id),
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

        const nextOffset = result.pagination?.nextOffset;

        offsetRef.current =
          typeof nextOffset === 'number'
            ? nextOffset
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
          !(fetchError instanceof Error && fetchError.name === 'AbortError')
        ) {
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : 'Something went wrong.',
          );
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

  const createLearningSession = useCallback(async () => {
    controllerRef.current?.abort();

    const requestId = ++requestIdRef.current;
    const controller = new AbortController();

    controllerRef.current = controller;
    inFlightRef.current = true;

    setLoading(true);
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
            mood: PREFERENCES.mood,
            situation: PREFERENCES.situation,
            difficulty: PREFERENCES.difficulty,
            goal: PREFERENCES.goal,
            available_time_minutes: 15,
          }),
        },
      );

      if (!response.ok) {
        throw new Error(`Learning session API: HTTP ${response.status}`);
      }

      const result = (await response.json()) as ApiResponse;

      if (requestId !== requestIdRef.current) return;

      const sessionId =
        result.session?.session_id ??
        result.session?.id ??
        result.data?.session?.session_id ??
        result.data?.session?.id;

      if (!sessionId) {
        throw new Error('The server did not return a learning session ID.');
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
        !(sessionError instanceof Error && sessionError.name === 'AbortError')
      ) {
        setError(
          sessionError instanceof Error
            ? sessionError.message
            : 'Unable to create your learning session.',
        );
        setLoading(false);
        setRefreshing(false);
        inFlightRef.current = false;
        controllerRef.current = null;
      }
    }
  }, [appliedSearch, fetchRecommendations, selectedCategory]);

  useEffect(() => {
    void createLearningSession();

    // Initial session only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* SEARCH */

  const handleSearch = useCallback(() => {
    Keyboard.dismiss();

    const value = searchText.trim();
    if (value === appliedSearch || !session) return;

    setAppliedSearch(value);

    void fetchRecommendations(
      session,
      selectedCategory,
      value,
      true,
    );
  }, [
    searchText,
    appliedSearch,
    session,
    selectedCategory,
    fetchRecommendations,
  ]);

  const clearSearch = useCallback(() => {
    setSearchText('');
    setAppliedSearch('');
    Keyboard.dismiss();

    if (session) {
      void fetchRecommendations(session, selectedCategory, '', true);
    }
  }, [session, selectedCategory, fetchRecommendations]);

  /* CATEGORY FILTER */

  const handleCategoryPress = useCallback(
    (category: string) => {
      if (category === selectedCategory || !session) return;

      setSelectedCategory(category);

      void fetchRecommendations(
        session,
        category,
        appliedSearch,
        true,
      );
    },
    [selectedCategory, session, appliedSearch, fetchRecommendations],
  );

  /* REFRESH */

  const handleRefresh = useCallback(() => {
    if (!session) {
      void createLearningSession();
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
    session,
    selectedCategory,
    appliedSearch,
    fetchRecommendations,
    createLearningSession,
  ]);

  /* PAGINATION */

  const handleLoadMore = useCallback(() => {
    if (
      loading ||
      loadingMore ||
      inFlightRef.current ||
      !hasMore ||
      !session ||
      videos.length === 0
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
    loading,
    loadingMore,
    hasMore,
    session,
    videos.length,
    selectedCategory,
    appliedSearch,
    fetchRecommendations,
  ]);

  /* OPEN VIDEO */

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

  /* VIDEO RENDER */

  const renderVideo = useCallback(
    ({ item }: { item: Video }) => (
      <View
        style={[
          styles.gridItem,
          columns > 1 && styles.gridItemCompact,
        ]}
      >
        <VideoCard video={item} onPress={handleVideoPress} />
      </View>
    ),
    [columns, handleVideoPress],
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
        >
          <Text style={styles.profileInitial}>U</Text>
        </Pressable>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.heroBadgeText}>
            KNOWLEDGE. DISCOVERY. PROGRESS.
          </Text>
        </View>

        <Text style={styles.heading}>
          Discover more.{' \n'}
          <Text style={styles.headingSecondary}>Become more.</Text>
        </Text>

        <Text style={styles.subheading}>
          Make every moment an opportunity to learn something meaningful.
        </Text>
      </View>

      {/* SEARCH */}

      <View style={styles.searchOuter}>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Search anything worth learning..."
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
            >
              <Text style={styles.clearText}>×</Text>
            </Pressable>
          )}

          <Pressable
            style={styles.searchButton}
            onPress={handleSearch}
          >
            <Text style={styles.searchButtonText}>↗</Text>
          </Pressable>
        </View>

        <Text style={styles.searchHint}>
          Search topics, concepts, ideas and more
        </Text>
      </View>

      {/* CATEGORIES */}

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionEyebrow}>EXPLORE YOUR WORLD</Text>
          <Text style={styles.sectionTitle}>Discover interests</Text>
        </View>
        <Text style={styles.sectionHint}>EXPLORE</Text>
      </View>

      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesList}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const active = selectedCategory === item;

          return (
            <Pressable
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
        }}
      />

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
                ? 'Recommended for you'
                : selectedCategory}
          </Text>

          <Text style={styles.feedDescription}>
            {appliedSearch
              ? `Results for "${appliedSearch}"`
              : 'Ideas and knowledge worth discovering.'}
          </Text>
        </View>

        {videos.length > 0 && (
          <View style={styles.countPill}>
            <Text style={styles.countText}>{videos.length}</Text>
          </View>
        )}
      </View>

      {loading && videos.length === 0 && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={C.white} />
          <Text style={styles.loadingText}>
            Preparing your learning feed...
          </Text>
        </View>
      )}

      {!loading && error && videos.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEyebrow}>CONNECTION ISSUE</Text>
          <Text style={styles.emptyTitle}>Your feed isn't ready.</Text>
          <Text style={styles.emptyDescription}>{error}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => void createLearningSession()}
          >
            <Text style={styles.retryText}>Try again ↗</Text>
          </Pressable>
        </View>
      )}

      {!loading && !error && videos.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEyebrow}>NOTHING HERE YET</Text>
          <Text style={styles.emptyTitle}>No videos found.</Text>
          <Text style={styles.emptyDescription}>
            Try another category or search term.
          </Text>

          <Pressable onPress={clearSearch} style={styles.resetButton}>
            <Text style={styles.resetText}>Clear search</Text>
          </Pressable>
        </View>
      )}

      {!loading && error && videos.length > 0 && (
        <View style={styles.inlineError}>
          <Text style={styles.inlineErrorText}>
            Couldn't load more videos. Your existing feed is still available.
          </Text>

          <Pressable
            onPress={() =>
              session &&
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
          <Text style={styles.loadingText}>Discovering more...</Text>
        </>
      ) : !hasMore && videos.length > 0 ? (
        <Text style={styles.endText}>
          You've reached the end of this collection.
        </Text>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <FlatList
        key={`feed-${columns}`}
        data={videos}
        keyExtractor={(item) => item.id}
        renderItem={renderVideo}
        numColumns={columns}
        columnWrapperStyle={
          columns > 1 ? styles.columnWrapper : undefined
        }
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        contentContainerStyle={styles.feedContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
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

/* DESIGN SYSTEM */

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
    paddingHorizontal: 23,
    paddingTop: 12,
    paddingBottom: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brand: {
    color: C.white,
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: 2.2,
  },

  tagline: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.5,
    fontWeight: '700',
    marginTop: 4,
  },

  profileButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: C.surface2,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileInitial: {
    color: C.white,
    fontSize: 16,
    fontWeight: '800',
  },

  hero: {
    paddingHorizontal: 23,
    paddingTop: 14,
    paddingBottom: 28,
  },

  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 20,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D6D8DB',
    marginRight: 8,
  },

  heroBadgeText: {
    color: C.secondary,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.1,
  },

  heading: {
    color: C.white,
    fontSize: 38,
    lineHeight: 46,
    fontWeight: '800',
    letterSpacing: -1.7,
  },

  headingSecondary: {
    color: '#858B94',
    fontWeight: '500',
  },

  subheading: {
    color: C.secondary,
    fontSize: 13,
    marginTop: 14,
    lineHeight: 21,
    maxWidth: 340,
  },

  searchOuter: {
    paddingHorizontal: 20,
    marginBottom: 36,
  },

  searchContainer: {
    minHeight: 59,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 17,
  },

  searchIcon: {
    color: C.secondary,
    fontSize: 26,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    color: C.white,
    fontSize: 13,
    paddingVertical: 12,
    minWidth: 0,
  },

  clearButton: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  clearText: {
    color: C.secondary,
    fontSize: 23,
  },

  searchButton: {
    width: 38,
    height: 38,
    marginLeft: 7,
    borderRadius: 12,
    backgroundColor: C.surface3,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchButtonText: {
    color: C.white,
    fontSize: 19,
  },

  searchHint: {
    color: C.muted,
    fontSize: 9,
    marginTop: 10,
    marginLeft: 5,
  },

  sectionHeader: {
    paddingHorizontal: 23,
    marginBottom: 17,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },

  sectionEyebrow: {
    color: C.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.7,
    marginBottom: 8,
  },

  sectionTitle: {
    color: C.white,
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.5,
  },

  sectionHint: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.3,
    marginBottom: 3,
  },

  categoriesList: {
    paddingHorizontal: 20,
    paddingBottom: 34,
    gap: 9,
  },

  categoryButton: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 25,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },

  categoryButtonSelected: {
    backgroundColor: C.white,
    borderColor: C.white,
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
    paddingHorizontal: 23,
    marginBottom: 22,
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
    letterSpacing: -0.9,
  },

  feedDescription: {
    color: C.secondary,
    fontSize: 11,
    marginTop: 7,
  },

  countPill: {
    minWidth: 37,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 18,
    backgroundColor: C.surface2,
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
    paddingHorizontal: 15,
    gap: 16,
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
    marginBottom: 29,
  },

  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#171A1F',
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
    backgroundColor: '#171A1F',
  },

  fallbackBrand: {
    color: C.secondary,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
  },

  fallbackLabel: {
    color: C.muted,
    fontSize: 7,
    letterSpacing: 1.7,
    marginTop: 7,
  },

  durationBadge: {
    position: 'absolute',
    right: 9,
    bottom: 9,
    backgroundColor: 'rgba(0,0,0,0.85)',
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
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    top: '50%',
    marginTop: -19,
  },

  playText: {
    color: C.white,
    fontSize: 12,
    marginLeft: 2,
  },

  videoInformation: {
    flexDirection: 'row',
    paddingTop: 13,
    alignItems: 'flex-start',
  },

  channelAvatar: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: C.surface3,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  channelAvatarText: {
    color: C.white,
    fontSize: 13,
    fontWeight: '800',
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
    letterSpacing: -0.25,
  },

  videoMetadata: {
    color: C.secondary,
    fontSize: 10,
    marginTop: 7,
  },

  videoCategoryWrap: {
    alignSelf: 'flex-start',
    marginTop: 9,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
    backgroundColor: C.surface2,
    borderWidth: 1,
    borderColor: C.border,
  },

  videoCategory: {
    color: C.secondary,
    fontSize: 9,
    letterSpacing: 0.3,
  },

  moreIcon: {
    color: C.secondary,
    fontSize: 21,
    paddingHorizontal: 5,
    marginLeft: 3,
  },

  loadingContainer: {
    paddingVertical: 60,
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
    paddingVertical: 34,
    alignItems: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 19,
  },

  emptyEyebrow: {
    color: C.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.7,
    marginBottom: 13,
  },

  emptyTitle: {
    color: C.white,
    fontSize: 21,
    fontWeight: '700',
    textAlign: 'center',
  },

  emptyDescription: {
    color: C.secondary,
    fontSize: 11,
    lineHeight: 19,
    marginTop: 11,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: C.white,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 13,
    marginTop: 23,
  },

  retryText: {
    color: C.black,
    fontWeight: '700',
    fontSize: 11,
  },

  resetButton: {
    marginTop: 18,
    padding: 8,
  },

  resetText: {
    color: C.white,
    fontSize: 12,
    fontWeight: '700',
  },

  inlineError: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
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
  },

  footer: {
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  endText: {
    color: C.muted,
    fontSize: 10,
  },
});
