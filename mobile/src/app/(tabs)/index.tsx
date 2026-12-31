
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
  background: '#08090B',
  surface: '#141619',
  surfaceSecondary: '#1C2024',
  border: '#292E33',
  text: '#F7F8FA',
  secondary: '#A5ABB2',
  muted: '#737B84',
  accent: '#E8EDF2',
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
        style={({ pressed }) => [
          styles.videoCard,
          pressed && styles.videoCardPressed,
        ]}
        onPress={() => onPress(video)}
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
              <Text style={styles.fallbackBrand}>UT-VL</Text>
              <Text style={styles.fallbackCaption}>
                Discover knowledge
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
            <Text style={styles.playIndicatorText}>▶</Text>
          </View>
        </View>

        <View style={styles.videoInformation}>
          <View style={styles.channelAvatar}>
            <Text style={styles.channelAvatarText}>
              {(video.channel || 'U').charAt(0).toUpperCase()}
            </Text>
          </View>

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

            <View style={styles.videoCategoryBadge}>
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

  const selectedCategoryRef = useRef<Category>('All');
  const appliedSearchRef = useRef('');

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
          selectedCategoryRef.current,
          appliedSearchRef.current,
          true,
        );
      } catch (sessionError) {
        setError(getErrorMessage(sessionError));
        setLoading(false);
      } finally {
        setCreatingSession(false);
      }
    },
    [fetchRecommendations],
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

    appliedSearchRef.current = value;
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
    appliedSearchRef.current = '';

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
      selectedCategoryRef.current = category;
      setSelectedCategory(category);
      offsetRef.current = 0;

      void fetchRecommendations(
        session,
        category,
        appliedSearchRef.current,
        true,
      );
    },
    [fetchRecommendations, session],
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

  const renderCategory = useCallback(
    ({ item }: { item: Category }) => {
      const selected = selectedCategory === item;

      return (
        <Pressable
          onPress={() => handleCategoryPress(item)}
          style={[
            styles.categoryButton,
            selected && styles.categoryButtonSelected,
          ]}
          accessibilityRole="button"
          accessibilityState={{ selected }}
        >
          <Text
            style={[
              styles.categoryText,
              selected && styles.categoryTextSelected,
            ]}
          >
            {item}
          </Text>
        </Pressable>
      );
    },
    [handleCategoryPress, selectedCategory],
  );

  const header = (
    <View>
      <View style={styles.topHeader}>
        <View style={styles.brandContainer}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>U</Text>
          </View>

          <View>
            <Text style={styles.brand}>UT-VL</Text>
            <Text style={styles.tagline}>
              Use of Time for Value of Life
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            style={styles.communityShortcut}
            onPress={() => router.push('/community')}
            accessibilityRole="button"
            accessibilityLabel="Open Community"
          >
            <Text style={styles.communityIcon}>◎</Text>
            <Text style={styles.communityShortcutText}>
              Community
            </Text>
          </Pressable>

          <Pressable
            style={styles.profileButton}
            onPress={() => router.push('/profile')}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
          >
            <Text style={styles.profileInitial}>U</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.headingContainer}>
        <Text style={styles.heading}>
          Make your time count.
        </Text>
        <Text style={styles.subheading}>
          Discover ideas worth exploring.
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search videos, topics and creators"
          placeholderTextColor={COLORS.muted}
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel="Search videos"
        />

        {searchText.length > 0 && (
          <Pressable
            onPress={clearSearch}
            style={styles.clearButton}
            accessibilityRole="button"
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
          <Text style={styles.searchButtonText}>Search</Text>
        </Pressable>
      </View>

      <View style={styles.categoryHeader}>
        <View>
          <Text style={styles.sectionTitle}>Explore topics</Text>
          <Text style={styles.sectionSubtitle}>
            Choose what you want to learn
          </Text>
        </View>
      </View>

      <View style={styles.categoriesContainer}>
        <FlatList
          horizontal
          data={[...CATEGORIES]}
          keyExtractor={(item) => item}
          renderItem={renderCategory}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
          extraData={selectedCategory}
        />
      </View>

      <View style={styles.feedHeading}>
        <View>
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
      </View>

      {loading && videos.length === 0 && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.text}
          />
          <Text style={styles.loadingText}>
            {creatingSession
              ? 'Preparing your learning session...'
              : 'Finding valuable videos...'}
          </Text>
        </View>
      )}

      {!loading && error.length > 0 && videos.length === 0 && (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyIconText}>!</Text>
          </View>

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
            accessibilityRole="button"
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      )}

      {!loading && !error && videos.length === 0 && (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyIconText}>⌕</Text>
          </View>

          <Text style={styles.emptyTitle}>
            No videos found
          </Text>

          <Text style={styles.emptyDescription}>
            Try another search term or choose a different topic.
          </Text>

          {!!appliedSearch && (
            <Pressable
              style={styles.retryButton}
              onPress={clearSearch}
              accessibilityRole="button"
            >
              <Text style={styles.retryText}>
                Clear search
              </Text>
            </Pressable>
          )}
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
        data={uniqueVideos}
        keyExtractor={(item) => item.id}
        renderItem={renderVideo}
        ListHeaderComponent={header}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator
                color={COLORS.text}
                size="small"
              />
              <Text style={styles.loadingText}>
                Loading more videos...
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
            tintColor={COLORS.text}
            colors={[COLORS.text]}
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
    paddingBottom: 18,
  },

  topHeader: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  brandMark: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  brandMarkText: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '900',
  },

  brand: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 1.2,
  },

  tagline: {
    color: COLORS.secondary,
    fontSize: 9,
    marginTop: 2,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  communityShortcut: {
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  communityIcon: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
  },

  communityShortcutText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '700',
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
    fontWeight: '800',
  },

  headingContainer: {
    paddingHorizontal: 19,
    marginTop: 5,
    marginBottom: 19,
  },

  heading: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -0.8,
  },

  subheading: {
    color: COLORS.secondary,
    fontSize: 13,
    marginTop: 6,
  },

  searchContainer: {
    marginHorizontal: 17,
    minHeight: 51,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },

  searchIcon: {
    color: COLORS.secondary,
    fontSize: 25,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 12,
    paddingVertical: 11,
    minWidth: 0,
  },

  clearButton: {
    paddingHorizontal: 7,
    paddingVertical: 5,
  },

  clearText: {
    color: COLORS.secondary,
    fontSize: 21,
  },

  searchButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginLeft: 5,
  },

  searchButtonText: {
    color: COLORS.black,
    fontSize: 11,
    fontWeight: '800',
  },

  categoryHeader: {
    paddingHorizontal: 19,
    marginTop: 26,
    marginBottom: 12,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
  },

  sectionSubtitle: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 4,
  },

  categoriesContainer: {
    marginBottom: 23,
  },

  categoriesList: {
    paddingHorizontal: 17,
    gap: 8,
  },

  categoryButton: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  categoryButtonSelected: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },

  categoryText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '700',
  },

  categoryTextSelected: {
    color: COLORS.black,
  },

  feedHeading: {
    paddingHorizontal: 19,
    marginBottom: 15,
  },

  feedDescription: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 5,
  },

  videoCard: {
    marginHorizontal: 0,
    marginBottom: 25,
  },

  videoCardPressed: {
    opacity: 0.88,
  },

  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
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

  fallbackBrand: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
  },

  fallbackCaption: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 5,
  },

  durationBadge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: 'rgba(0,0,0,0.88)',
    borderRadius: 5,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },

  durationText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '700',
  },

  playIndicator: {
    position: 'absolute',
    right: 11,
    top: 11,
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  playIndicatorText: {
    color: COLORS.text,
    fontSize: 11,
    marginLeft: 2,
  },

  videoInformation: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 15,
    paddingTop: 12,
  },

  channelAvatar: {
    width: 37,
    height: 37,
    borderRadius: 19,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  channelAvatarText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
  },

  videoTextContainer: {
    flex: 1,
    paddingRight: 8,
  },

  videoTitle: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },

  videoMetadata: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 5,
  },

  videoCategoryBadge: {
    alignSelf: 'flex-start',
    marginTop: 7,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 5,
    backgroundColor: COLORS.surfaceSecondary,
  },

  videoCategory: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '600',
  },

  moreIcon: {
    color: COLORS.secondary,
    fontSize: 22,
    fontWeight: '700',
    paddingHorizontal: 3,
    marginTop: -5,
  },

  loadingContainer: {
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 10,
  },

  emptyContainer: {
    paddingHorizontal: 25,
    paddingVertical: 43,
    alignItems: 'center',
  },

  emptyIcon: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  emptyIconText: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '700',
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },

  emptyDescription: {
    color: COLORS.secondary,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 8,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 9,
    paddingHorizontal: 20,
    paddingVertical: 11,
    marginTop: 18,
  },

  retryText: {
    color: COLORS.black,
    fontWeight: '800',
    fontSize: 11,
  },

  footerLoader: {
    paddingVertical: 22,
    alignItems: 'center',
  },

  footerSpace: {
    height: 20,
  },
});
