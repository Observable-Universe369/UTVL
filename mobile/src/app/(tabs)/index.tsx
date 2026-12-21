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
} from 'react-native';

import { router } from 'expo-router';

const API_URL = 'https://utvl-edge-api.irraakfinance.workers.dev';
const PAGE_SIZE = 20;

const COLORS = {
  background: '#000000',
  surface: '#101010',
  surfaceSecondary: '#171717',
  border: '#252525',
  text: '#FFFFFF',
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

  if (
    /^[a-zA-Z0-9_-]{11}$/.test(trimmed)
  ) {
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
    channel:
      video.channel_title ||
      video.channel ||
      'UT-VL',
    duration:
      video.duration?.toString() || '',
    category:
      video.category || 'Knowledge',
    views:
      video.view_count?.toString() || '',
  };
};

const formatViews = (value: string): string => {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) {
    return '';
  }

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

          {!!video.duration && (
            <View style={styles.durationBadge}>
              <Text style={styles.durationText}>
                {video.duration}
              </Text>
            </View>
          )}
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
              {metadata.join(' · ')}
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
  const [videos, setVideos] = useState<Video[]>([]);
  const [session, setSession] = useState<Session | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<Category>('All');

  const [searchText, setSearchText] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const [preferences, setPreferences] =
    useState<Preferences>(DEFAULT_PREFERENCES);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [creatingSession, setCreatingSession] = useState(false);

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

  const updatePreference = useCallback(
    (key: keyof Preferences, value: string) => {
      setPreferences((current) => ({
        ...current,
        [key]: value,
      }));
    },
    [],
  );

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
          throw new Error(
            `Unable to load recommendations (${response.status}).`,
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

          if (reset) {
            setVideos([]);
          }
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
      setCreatingSession(true);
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
          throw new Error(
            `Unable to create learning session (${response.status}).`,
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

        setSession(newSession);
        offsetRef.current = 0;

        await fetchRecommendations(
          newSession,
          selectedCategory,
          appliedSearch,
          true,
        );
      } catch (sessionError) {
        setError(getErrorMessage(sessionError));
        setLoading(false);
      } finally {
        setCreatingSession(false);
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
    fetchRecommendations,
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
      <VideoCard
        video={item}
        onPress={handleVideoPress}
      />
    ),
    [handleVideoPress],
  );

  const categoryList = useMemo(
    () =>
      CATEGORIES.map((category) => (
        <Pressable
          key={category}
          onPress={() => handleCategoryPress(category)}
          style={[
            styles.categoryButton,
            selectedCategory === category &&
              styles.categoryButtonSelected,
          ]}
        >
          <Text
            style={[
              styles.categoryText,
              selectedCategory === category &&
                styles.categoryTextSelected,
            ]}
          >
            {category}
          </Text>
        </Pressable>
      )),
    [handleCategoryPress, selectedCategory],
  );

  const header = (
    <View>
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.brand}>UT-VL</Text>
          <Text style={styles.tagline}>
            Use of Time for Value of Life
          </Text>
        </View>

        <Pressable
          style={styles.profileButton}
          onPress={() => router.push('/profile')}
        >
          <Text style={styles.profileInitial}>U</Text>
        </Pressable>
      </View>

      <View style={styles.headingContainer}>
        <Text style={styles.heading}>
          Discover something valuable.
        </Text>
        <Text style={styles.subheading}>
          Make your time count.
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Discover something valuable..."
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
          <Text style={styles.searchButtonText}>Search</Text>
        </Pressable>
      </View>

      <View style={styles.categoryHeader}>
        <Text style={styles.sectionTitle}>Explore</Text>
        <Text style={styles.sectionSubtitle}>
          Choose what interests you
        </Text>
      </View>

      <View style={styles.categoriesContainer}>
        <FlatList
          horizontal
          data={CATEGORIES as unknown as Category[]}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handleCategoryPress(item)}
              style={[
                styles.categoryButton,
                selectedCategory === item &&
                  styles.categoryButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === item &&
                    styles.categoryTextSelected,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          )}
        />
      </View>

      <View style={styles.feedHeading}>
        <Text style={styles.sectionTitle}>
          {appliedSearch
            ? 'Search results'
            : selectedCategory === 'All'
              ? 'Recommended for you'
              : selectedCategory}
        </Text>

        <Text style={styles.feedDescription}>
          {appliedSearch
            ? `Results for "${appliedSearch}"`
            : 'Knowledge worth your time'}
        </Text>
      </View>

      {loading && videos.length === 0 && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.white}
          />
          <Text style={styles.loadingText}>
            Finding valuable videos...
          </Text>
        </View>
      )}

      {!loading && error.length > 0 && videos.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            Unable to load videos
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
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      )}

      {!loading && !error && videos.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            No videos found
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
      <StatusBar barStyle="light-content" />

      <FlatList
        data={uniqueVideos}
        keyExtractor={(item) => item.id}
        renderItem={renderVideo}
        ListHeaderComponent={header}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator
                color={COLORS.white}
                size="small"
              />
              <Text style={styles.loadingText}>
                Loading more...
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
            progressBackgroundColor={COLORS.surface}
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
    paddingBottom: 24,
  },

  topHeader: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brand: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  tagline: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 3,
    letterSpacing: 0.3,
  },

  profileButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surfaceSecondary,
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

  headingContainer: {
    paddingHorizontal: 20,
    marginTop: 5,
    marginBottom: 20,
  },

  heading: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.7,
  },

  subheading: {
    color: COLORS.secondary,
    fontSize: 14,
    marginTop: 7,
  },

  searchContainer: {
    marginHorizontal: 20,
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
  },

  searchIcon: {
    color: COLORS.secondary,
    fontSize: 25,
    marginRight: 9,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    paddingVertical: 0,
    minWidth: 0,
  },

  clearButton: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  clearText: {
    color: COLORS.secondary,
    fontSize: 21,
  },

  searchButton: {
    backgroundColor: COLORS.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginLeft: 5,
  },

  searchButtonText: {
    color: COLORS.background,
    fontSize: 11,
    fontWeight: '700',
  },

  categoryHeader: {
    paddingHorizontal: 20,
    marginTop: 27,
    marginBottom: 12,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
  },

  sectionSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 4,
  },

  categoriesContainer: {
    marginBottom: 24,
  },

  categoriesList: {
    paddingHorizontal: 20,
    gap: 8,
  },

  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  categoryButtonSelected: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.white,
  },

  categoryText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },

  categoryTextSelected: {
    color: COLORS.background,
  },

  feedHeading: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },

  feedDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },

  videoCard: {
    marginHorizontal: 16,
    marginBottom: 25,
  },

  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
  },

  thumbnail: {
    width: '100%',
    height: '100%',
  },

  thumbnailFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceSecondary,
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
    backgroundColor: 'rgba(0,0,0,0.85)',
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },

  durationText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '600',
  },

  videoInformation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 11,
  },

  videoTextContainer: {
    flex: 1,
    paddingRight: 12,
  },

  videoTitle: {
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
  },

  videoMetadata: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 6,
  },

  videoCategory: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },

  moreIcon: {
    color: COLORS.secondary,
    fontSize: 22,
    fontWeight: '700',
    marginTop: -5,
  },

  loadingContainer: {
    paddingVertical: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 10,
  },

  emptyContainer: {
    paddingHorizontal: 25,
    paddingVertical: 45,
    alignItems: 'center',
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },

  emptyDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: COLORS.white,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 11,
    marginTop: 18,
  },

  retryText: {
    color: COLORS.background,
    fontWeight: '700',
    fontSize: 12,
  },

  footerLoader: {
    paddingVertical: 22,
    alignItems: 'center',
  },

  footerSpace: {
    height: 20,
  },
});
