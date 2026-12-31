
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

const COLORS = {
  background: '#08090B',
  surface: 'rgba(255,255,255,0.045)',
  surfaceStrong: 'rgba(255,255,255,0.075)',
  surfaceActive: 'rgba(255,255,255,0.12)',
  border: 'rgba(255,255,255,0.10)',
  text: '#F5F5F5',
  secondary: '#A1A1A1',
  muted: '#666666',
  white: '#FFFFFF',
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
  url?: string;
  title?: string;
  thumbnail_url?: string;
  thumbnail?: string;
  channel_title?: string;
  channel?: string;
  duration?: string | number;
  category?: string;
  view_count?: string | number;
};

type ApiSession = {
  id?: string;
  session_id?: string;
};

type ApiResponse = {
  videos?: ApiVideo[];
  recommendations?: ApiVideo[];
  results?: ApiVideo[];
  session?: ApiSession;
  data?: {
    videos?: ApiVideo[];
    recommendations?: ApiVideo[];
    results?: ApiVideo[];
    session?: ApiSession;
  };
  has_more?: boolean;
  hasMore?: boolean;
  total?: number;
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

const getYouTubeId = (value?: string): string => {
  if (!value) return '';

  const trimmed = value.trim();

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }

  return '';
};

const normalizeVideo = (video: ApiVideo): Video | null => {
  const rawId =
    video.youtube_id ??
    video.video_id?.toString() ??
    video.id?.toString() ??
    '';

  const youtubeId =
    getYouTubeId(video.youtube_id) ||
    getYouTubeId(video.source_url) ||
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
        ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
        : ''),
    channel: video.channel_title || video.channel || 'UT-VL',
    duration: video.duration?.toString() || '',
    category: video.category || 'Knowledge',
    views: video.view_count?.toString() || '',
  };
};

const formatViews = (value: string): string => {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) return '';

  if (number >= 1_000_000) {
    return `${(number / 1_000_000).toFixed(1)}M views`;
  }

  if (number >= 1_000) {
    return `${(number / 1_000).toFixed(1)}K views`;
  }

  return `${number} views`;
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
};

const GlassSurface = memo(
  ({
    children,
    style,
  }: {
    children: React.ReactNode;
    style?: object;
  }) => (
    <View style={[styles.glassSurface, style]}>
      {children}
    </View>
  ),
);

GlassSurface.displayName = 'GlassSurface';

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
              <Text style={styles.fallbackText}>UT-VL</Text>
            </View>
          )}

          <View style={styles.thumbnailShade} />

          {!!video.duration && (
            <View style={styles.durationBadge}>
              <Text style={styles.durationText}>
                {video.duration}
              </Text>
            </View>
          )}

          <View style={styles.playIndicator}>
            <Text style={styles.playIndicatorText}>▶</Text>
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

            <Text style={styles.videoCategory}>
              {video.category}
            </Text>
          </View>

          <Text style={styles.moreIcon}>···</Text>
        </View>
      </Pressable>
    );
  },
);

VideoCard.displayName = 'VideoCard';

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

  const [preferences] =
    useState<Preferences>(DEFAULT_PREFERENCES);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');

  const offsetRef = useRef(0);
  const requestIdRef = useRef(0);
  const loadingMoreRef = useRef(false);

  const uniqueVideos = useMemo(() => {
    const seen = new Set<string>();

    return videos.filter((video) => {
      if (seen.has(video.id)) return false;
      seen.add(video.id);
      return true;
    });
  }, [videos]);

  const fetchRecommendations = useCallback(
    async (
      targetSession: Session | null,
      category: Category,
      search: string,
      reset: boolean,
    ) => {
      if (!targetSession?.session_id) {
        setLoading(false);
        setError('Your learning session is not ready.');
        return;
      }

      if (loadingMoreRef.current && !reset) return;

      const requestId = ++requestIdRef.current;
      const offset = reset ? 0 : offsetRef.current;

      if (reset) {
        setLoading(true);
        setError('');
        loadingMoreRef.current = false;
      } else {
        loadingMoreRef.current = true;
        setLoadingMore(true);
      }

      try {
        const params = new URLSearchParams({
          session_id: targetSession.session_id,
          limit: PAGE_SIZE.toString(),
          offset: offset.toString(),
        });

        if (category !== 'All') {
          params.append('category', category);
        }

        if (search.trim()) {
          params.append('search', search.trim());
        }

        const response = await fetch(
          `${API_URL}/api/recommendations?${params.toString()}`,
        );

        if (!response.ok) {
          const body = await response.text();
          throw new Error(
            `Recommendations API (${response.status}): ${body.slice(0, 300)}`,
          );
        }

        const result =
          (await response.json()) as ApiResponse;

        if (requestId !== requestIdRef.current) return;

        if (result.error) {
          throw new Error(result.error);
        }

        const rawVideos =
          result.videos ??
          result.recommendations ??
          result.results ??
          result.data?.videos ??
          result.data?.recommendations ??
          result.data?.results ??
          [];

        const normalized = rawVideos
          .map(normalizeVideo)
          .filter((video): video is Video => video !== null);

        setVideos((current) => {
          if (reset) return normalized;

          const existingIds = new Set(
            current.map((video) => video.id),
          );

          return [
            ...current,
            ...normalized.filter(
              (video) => !existingIds.has(video.id),
            ),
          ];
        });

        offsetRef.current = offset + rawVideos.length;

        setHasMore(
          result.has_more ??
          result.hasMore ??
          rawVideos.length >= PAGE_SIZE,
        );
      } catch (fetchError) {
        if (requestId === requestIdRef.current) {
          setError(getErrorMessage(fetchError));

          if (reset) setVideos([]);
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
          loadingMoreRef.current = false;
        }
      }
    },
    [],
  );

  const createLearningSession = useCallback(
    async (currentPreferences: Preferences) => {
      const requestId = ++requestIdRef.current;

      setLoading(true);
      setError('');

      try {
        const response = await fetch(
          `${API_URL}/api/recommendations/sessions`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              mood: currentPreferences.mood,
              situation: currentPreferences.situation,
              difficulty: currentPreferences.difficulty,
              goal: currentPreferences.goal,
              available_time_minutes: Number.parseInt(
                currentPreferences.availableTime,
                10,
              ) || 15,
            }),
          },
        );

        if (!response.ok) {
          const body = await response.text();

          throw new Error(
            `Learning session API (${response.status}): ${body.slice(0, 400)}`,
          );
        }

        const result =
          (await response.json()) as ApiResponse;

        const sessionId =
          result.session?.session_id ??
          result.session?.id ??
          result.data?.session?.session_id ??
          result.data?.session?.id;

        if (!sessionId) {
          throw new Error(
            'The server did not return a valid session.',
          );
        }

        const newSession = { session_id: sessionId };

        if (requestId !== requestIdRef.current) return;

        setSession(newSession);
        offsetRef.current = 0;

        await fetchRecommendations(
          newSession,
          selectedCategory,
          appliedSearch,
          true,
        );
      } catch (sessionError) {
        if (requestId === requestIdRef.current) {
          setError(getErrorMessage(sessionError));
          setLoading(false);
        }
      }
    },
    [
      appliedSearch,
      fetchRecommendations,
      selectedCategory,
    ],
  );

  useEffect(() => {
    void createLearningSession(DEFAULT_PREFERENCES);
  }, [createLearningSession]);

  const handleVideoPress = useCallback((video: Video) => {
    const videoId = video.youtubeId || video.id;

    if (!videoId) return;

    router.push({
      pathname: '/video',
      params: {
        id: videoId,
        title: video.title,
      },
    });
  }, []);

  const handleSearch = useCallback(() => {
    Keyboard.dismiss();

    const value = searchText.trim();
    setAppliedSearch(value);
    offsetRef.current = 0;

    void fetchRecommendations(
      session,
      selectedCategory,
      value,
      true,
    );
  }, [
    fetchRecommendations,
    searchText,
    session,
    selectedCategory,
  ]);

  const clearSearch = useCallback(() => {
    setSearchText('');
    setAppliedSearch('');

    void fetchRecommendations(
      session,
      selectedCategory,
      '',
      true,
    );
  }, [
    fetchRecommendations,
    session,
    selectedCategory,
  ]);

  const handleCategoryPress = useCallback(
    (category: Category) => {
      setSelectedCategory(category);
      offsetRef.current = 0;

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
      session,
    ],
  );

  const handleRefresh = useCallback(() => {
    if (!session) {
      void createLearningSession(preferences);
      return;
    }

    setRefreshing(true);
    offsetRef.current = 0;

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
    preferences,
    selectedCategory,
    session,
  ]);

  const handleLoadMore = useCallback(() => {
    if (
      loading ||
      loadingMore ||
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
    appliedSearch,
    fetchRecommendations,
    hasMore,
    loading,
    loadingMore,
    selectedCategory,
    session,
    videos.length,
  ]);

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

  const header = (
    <View>
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.brand}>UT-VL</Text>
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

      <View style={styles.searchOuter}>
        <GlassSurface style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Search knowledge, ideas, topics..."
            placeholderTextColor={COLORS.muted}
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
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
        </GlassSurface>
      </View>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionEyebrow}>EXPLORE</Text>
          <Text style={styles.sectionTitle}>Your interests</Text>
        </View>

        <Text style={styles.sectionHint}>
          SELECT A TOPIC
        </Text>
      </View>

      <FlatList
        horizontal
        data={CATEGORIES as unknown as Category[]}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesList}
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

        {videos.length > 0 && (
          <View style={styles.countPill}>
            <Text style={styles.countText}>
              {videos.length}
            </Text>
          </View>
        )}
      </View>

      {loading && videos.length === 0 && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.white}
          />
          <Text style={styles.loadingText}>
            Preparing your learning feed...
          </Text>
        </View>
      )}

      {!loading && error.length > 0 && videos.length === 0 && (
        <GlassSurface style={styles.emptyContainer}>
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
            onPress={() =>
              void createLearningSession(preferences)
            }
          >
            <Text style={styles.retryText}>
              Try again  ↗
            </Text>
          </Pressable>
        </GlassSurface>
      )}

      {!loading && !error && videos.length === 0 && (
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
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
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
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator
                color={COLORS.white}
                size="small"
              />
              <Text style={styles.loadingText}>
                Discovering more...
              </Text>
            </View>
          ) : (
            <View style={styles.footerSpace} />
          )
        }
        contentContainerStyle={styles.feedContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.white}
            colors={[COLORS.white]}
            progressBackgroundColor="#17191D"
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  feedContent: {
    paddingBottom: 32,
  },

  topHeader: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brand: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 2.2,
  },

  tagline: {
    color: COLORS.muted,
    fontSize: 8,
    marginTop: 5,
    letterSpacing: 1.5,
    fontWeight: '600',
  },

  profileButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.surfaceStrong,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileInitial: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },

  hero: {
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 27,
  },

  eyebrow: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2.1,
    marginBottom: 17,
  },

  heading: {
    color: COLORS.text,
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '800',
    letterSpacing: -1.5,
  },

  headingSecondary: {
    color: '#888B91',
    fontWeight: '500',
  },

  subheading: {
    color: COLORS.secondary,
    fontSize: 13,
    marginTop: 14,
    letterSpacing: 0.1,
  },

  searchOuter: {
    paddingHorizontal: 20,
    marginBottom: 35,
  },

  glassSurface: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    overflow: 'hidden',
  },

  searchContainer: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },

  searchIcon: {
    color: COLORS.secondary,
    fontSize: 25,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 12,
    paddingVertical: 12,
    minWidth: 0,
  },

  clearButton: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  clearText: {
    color: COLORS.secondary,
    fontSize: 22,
  },

  searchButton: {
    width: 36,
    height: 36,
    marginLeft: 8,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceActive,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '600',
  },

  sectionHeader: {
    paddingHorizontal: 22,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },

  sectionEyebrow: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.7,
    marginBottom: 6,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.4,
  },

  sectionHint: {
    color: COLORS.muted,
    fontSize: 8,
    letterSpacing: 1.1,
  },

  categoriesList: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    gap: 9,
  },

  categoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  categoryButtonSelected: {
    backgroundColor: '#EDEDED',
    borderColor: '#EDEDED',
  },

  categoryText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '600',
  },

  categoryTextSelected: {
    color: '#090A0C',
  },

  feedHeader: {
    paddingHorizontal: 22,
    marginBottom: 19,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  feedHeadingText: {
    flex: 1,
  },

  feedTitle: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.7,
  },

  feedDescription: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 6,
  },

  countPill: {
    minWidth: 35,
    height: 30,
    paddingHorizontal: 9,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceStrong,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  countText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '700',
  },

  columnWrapper: {
    paddingHorizontal: 12,
    gap: 10,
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
    marginBottom: 26,
  },

  videoCardCompact: {
    marginHorizontal: 0,
    marginBottom: 24,
  },

  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#17191D',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },

  thumbnail: {
    width: '100%',
    height: '100%',
  },

  thumbnailShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.035)',
  },

  thumbnailFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#17191D',
  },

  fallbackText: {
    color: COLORS.secondary,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2,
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
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '700',
  },

  playIndicator: {
    position: 'absolute',
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    top: '50%',
    marginTop: -17,
  },

  playIndicatorText: {
    color: COLORS.white,
    fontSize: 12,
    marginLeft: 2,
  },

  videoInformation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
  },

  videoTextContainer: {
    flex: 1,
    paddingRight: 8,
    minWidth: 0,
  },

  videoTitle: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    letterSpacing: -0.2,
  },

  videoMetadata: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 7,
  },

  videoCategory: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 6,
    letterSpacing: 0.3,
  },

  moreIcon: {
    color: COLORS.secondary,
    fontSize: 21,
    fontWeight: '700',
    marginTop: -5,
  },

  loadingContainer: {
    paddingVertical: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 12,
  },

  emptyContainer: {
    marginHorizontal: 20,
    paddingHorizontal: 22,
    paddingVertical: 30,
    alignItems: 'center',
  },

  emptyEyebrow: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.7,
    marginBottom: 12,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },

  emptyDescription: {
    color: COLORS.secondary,
    fontSize: 11,
    lineHeight: 19,
    marginTop: 10,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: '#EEEEEE',
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginTop: 22,
  },

  retryText: {
    color: '#08090B',
    fontWeight: '700',
    fontSize: 11,
  },

  footerLoader: {
    paddingVertical: 25,
    alignItems: 'center',
  },

  footerSpace: {
    height: 25,
  },
});
