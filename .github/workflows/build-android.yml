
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
  background: '#090B0F',
  text: '#F5F6F8',
  secondary: '#A0A5AE',
  muted: '#707783',
  glass: 'rgba(255,255,255,0.075)',
  glassStrong: 'rgba(255,255,255,0.12)',
  accent: '#E8EDF4',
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
  channel_name?: string;
  channel?: string;
  duration?: string | number;
  duration_seconds?: number;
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
  pagination?: {
    hasMore?: boolean;
    nextOffset?: number | null;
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
  goal: 'Learn something',
  availableTime: '20',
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

const formatDuration = (value?: string | number): string => {
  if (value === undefined || value === null || value === '') {
    return '';
  }

  if (typeof value === 'string' && value.includes(':')) {
    return value;
  }

  const seconds = Number(value);

  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '';
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
  }

  return `${minutes}:${String(remaining).padStart(2, '0')}`;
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
      video.channel_name ||
      video.channel_title ||
      video.channel ||
      'UT-VL',
    duration: formatDuration(
      video.duration_seconds ?? video.duration,
    ),
    category: video.category || 'Knowledge',
    views: video.view_count?.toString() || '',
  };
};

const formatViews = (value: string): string => {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) {
    return '';
  }

  if (number >= 1000000) {
    return `${(number / 1000000).toFixed(1)}M views`;
  }

  if (number >= 1000) {
    return `${(number / 1000).toFixed(1)}K views`;
  }

  return `${number} views`;
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
};

/* --------------------------------------------------
   VIDEO PRESENTATION
-------------------------------------------------- */

const VideoImage = memo(
  ({
    uri,
    style,
  }: {
    uri: string;
    style: object;
  }) => {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
      setFailed(false);
    }, [uri]);

    if (!uri || failed) {
      return (
        <View style={[style, styles.imageFallback]}>
          <Text style={styles.fallbackText}>UT—VL</Text>
        </View>
      );
    }

    return (
      <Image
        source={{ uri }}
        style={style}
        resizeMode="cover"
        onError={() => setFailed(true)}
      />
    );
  },
);

VideoImage.displayName = 'VideoImage';

/* --------------------------------------------------
   FEATURED VIDEO
-------------------------------------------------- */

const FeaturedVideo = memo(
  ({
    video,
    onPress,
  }: {
    video: Video;
    onPress: (video: Video) => void;
  }) => {
    return (
      <Pressable
        style={styles.featuredContainer}
        onPress={() => onPress(video)}
      >
        <VideoImage
          uri={video.thumbnail}
          style={styles.featuredImage}
        />

        <View style={styles.featuredTop}>
          <View style={styles.glassPill}>
            <Text style={styles.glassPillText}>
              DISCOVER
            </Text>
          </View>

          {!!video.duration && (
            <View style={styles.glassPill}>
              <Text style={styles.glassPillText}>
                {video.duration}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.playIndicator}>
          <Text style={styles.playIndicatorText}>▶</Text>
        </View>

        <View style={styles.featuredInformation}>
          <Text style={styles.featuredCategory}>
            {video.category.toUpperCase()}
          </Text>

          <Text
            style={styles.featuredTitle}
            numberOfLines={2}
          >
            {video.title}
          </Text>

          <Text style={styles.featuredChannel}>
            {video.channel}
          </Text>
        </View>
      </Pressable>
    );
  },
);

FeaturedVideo.displayName = 'FeaturedVideo';

/* --------------------------------------------------
   EDITORIAL VIDEO ITEM
-------------------------------------------------- */

const VideoItem = memo(
  ({
    video,
    index,
    onPress,
  }: {
    video: Video;
    index: number;
    onPress: (video: Video) => void;
  }) => {
    return (
      <Pressable
        style={styles.videoItem}
        onPress={() => onPress(video)}
      >
        <View style={styles.videoImageContainer}>
          <VideoImage
            uri={video.thumbnail}
            style={styles.videoImage}
          />

          {!!video.duration && (
            <View style={styles.durationPill}>
              <Text style={styles.durationText}>
                {video.duration}
              </Text>
            </View>
          )}

          <View style={styles.imagePlay}>
            <Text style={styles.imagePlayText}>▶</Text>
          </View>
        </View>

        <View style={styles.videoInformation}>
          <Text style={styles.videoCategory}>
            {video.category.toUpperCase()}
          </Text>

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
            {video.channel}
            {formatViews(video.views)
              ? ` · ${formatViews(video.views)}`
              : ''}
          </Text>

          <Text style={styles.videoIndex}>
            {String(index + 2).padStart(2, '0')}
          </Text>
        </View>
      </Pressable>
    );
  },
);

VideoItem.displayName = 'VideoItem';

/* --------------------------------------------------
   HOME SCREEN
-------------------------------------------------- */

export default function HomeScreen() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [session, setSession] = useState<Session | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<Category>('All');

  const [searchText, setSearchText] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [creatingSession, setCreatingSession] = useState(false);

  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');

  const offsetRef = useRef(0);
  const requestIdRef = useRef(0);
  const loadingMoreRef = useRef(false);
  const sessionRequestRef = useRef(0);

  const uniqueVideos = useMemo(() => {
    const seen = new Set<string>();

    return videos.filter((video) => {
      if (seen.has(video.id)) return false;
      seen.add(video.id);
      return true;
    });
  }, [videos]);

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

  /* LOAD RECOMMENDATIONS */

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
          result.pagination?.hasMore ??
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

  /* CREATE LEARNING SESSION */

  const createLearningSession = useCallback(
    async (preferences: Preferences) => {
      const currentRequest = ++sessionRequestRef.current;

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
              mood: preferences.mood,
              situation: preferences.situation,
              difficulty: preferences.difficulty,
              goal: preferences.goal,
              available_time_minutes:
                Number(preferences.availableTime),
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

        if (currentRequest !== sessionRequestRef.current) {
          return;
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
        if (currentRequest === sessionRequestRef.current) {
          setError(getErrorMessage(sessionError));
          setLoading(false);
        }
      } finally {
        if (currentRequest === sessionRequestRef.current) {
          setCreatingSession(false);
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

  /* SEARCH */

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

  /* CATEGORY */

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

  /* REFRESH */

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

  /* PAGINATION */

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

  /* CATEGORY RAIL */

  const categoryRail = (
    <FlatList
      horizontal
      data={CATEGORIES as unknown as Category[]}
      keyExtractor={(item) => item}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.categoryRail}
      renderItem={({ item }) => {
        const selected = selectedCategory === item;

        return (
          <Pressable
            onPress={() => handleCategoryPress(item)}
            style={[
              styles.categoryPill,
              selected && styles.categoryPillSelected,
            ]}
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
      }}
    />
  );

  /* HEADER */

  const header = (
    <View>
      <View style={styles.topHeader}>
        <Pressable
          style={styles.brandButton}
          onPress={() => {
            setSelectedCategory('All');
            setSearchText('');
            setAppliedSearch('');

            void fetchRecommendations(
              session,
              'All',
              '',
              true,
            );
          }}
        >
          <Text style={styles.brand}>UT—VL</Text>
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable
            style={styles.headerIcon}
            onPress={() => router.push('/profile')}
          >
            <Text style={styles.headerIconText}>○</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.introduction}>
        <Text style={styles.eyebrow}>
          YOUR TIME. YOUR DISCOVERY.
        </Text>

        <Text style={styles.heading}>
          Explore what matters.
        </Text>
      </View>

      <View style={styles.searchGlass}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search knowledge and ideas"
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
          style={styles.searchAction}
          onPress={handleSearch}
        >
          <Text style={styles.searchActionText}>↗</Text>
        </Pressable>
      </View>

      <View style={styles.categoryHeading}>
        <Text style={styles.sectionTitle}>
          Explore subjects
        </Text>
      </View>

      {categoryRail}

      <View style={styles.feedHeading}>
        <View>
          <Text style={styles.eyebrow}>
            {appliedSearch
              ? 'SEARCH'
              : selectedCategory === 'All'
                ? 'PERSONALIZED DISCOVERY'
                : 'SUBJECT COLLECTION'}
          </Text>

          <Text style={styles.sectionTitle}>
            {appliedSearch
              ? 'Search results'
              : selectedCategory === 'All'
                ? 'Recommended'
                : selectedCategory}
          </Text>
        </View>

        {videos.length > 0 && (
          <Text style={styles.resultCount}>
            {videos.length} loaded
          </Text>
        )}
      </View>

      {loading && videos.length === 0 && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.accent}
          />
          <Text style={styles.loadingText}>
            Preparing your discoveries...
          </Text>
        </View>
      )}

      {!loading && error.length > 0 && videos.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            Unable to load discoveries
          </Text>

          <Text style={styles.emptyDescription}>
            {error}
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={() =>
              void createLearningSession(DEFAULT_PREFERENCES)
            }
          >
            <Text style={styles.retryText}>
              Try again ↗
            </Text>
          </Pressable>
        </View>
      )}

      {!loading && !error && videos.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            Nothing found
          </Text>

          <Text style={styles.emptyDescription}>
            Explore another subject or try a different search.
          </Text>
        </View>
      )}

      {videos.length > 0 && (
        <View style={styles.featuredHeading}>
          <Text style={styles.eyebrow}>
            FIRST DISCOVERY
          </Text>
        </View>
      )}

      {videos.length > 0 && (
        <FeaturedVideo
          video={videos[0]}
          onPress={handleVideoPress}
        />
      )}

      {videos.length > 1 && (
        <View style={styles.moreHeading}>
          <Text style={styles.sectionTitle}>
            Continue exploring
          </Text>
          <Text style={styles.moreDescription}>
            More ideas worth your time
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
        data={uniqueVideos.slice(1)}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <VideoItem
            video={item}
            index={index}
            onPress={handleVideoPress}
          />
        )}
        ListHeaderComponent={header}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator
                color={COLORS.accent}
                size="small"
              />
              <Text style={styles.loadingText}>
                Loading more discoveries...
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
            progressBackgroundColor="#171B22"
          />
        }
      />
    </SafeAreaView>
  );
}

/* --------------------------------------------------
   VISUAL SYSTEM
-------------------------------------------------- */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  feedContent: {
    paddingBottom: 35,
  },

  topHeader: {
    paddingHorizontal: 21,
    paddingTop: 12,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  brandButton: {
    paddingVertical: 5,
  },

  brand: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -1.2,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerIcon: {
    width: 39,
    height: 39,
    borderRadius: 22,
    backgroundColor: COLORS.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerIconText: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '300',
  },

  introduction: {
    paddingHorizontal: 21,
    marginTop: 18,
    marginBottom: 20,
  },

  eyebrow: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.8,
  },

  heading: {
    color: COLORS.text,
    fontSize: 27,
    lineHeight: 35,
    fontWeight: '700',
    letterSpacing: -1.1,
    marginTop: 8,
  },

  searchGlass: {
    marginHorizontal: 19,
    minHeight: 51,
    borderRadius: 28,
    backgroundColor: COLORS.glass,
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
    minWidth: 0,
    color: COLORS.text,
    fontSize: 13,
    paddingVertical: 0,
  },

  clearButton: {
    paddingHorizontal: 7,
  },

  clearText: {
    color: COLORS.secondary,
    fontSize: 21,
  },

  searchAction: {
    width: 32,
    height: 32,
    borderRadius: 18,
    backgroundColor: COLORS.glassStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 5,
  },

  searchActionText: {
    color: COLORS.text,
    fontSize: 18,
  },

  categoryHeading: {
    paddingHorizontal: 21,
    marginTop: 30,
    marginBottom: 13,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '650',
    letterSpacing: -0.45,
  },

  categoryRail: {
    paddingHorizontal: 19,
    gap: 9,
  },

  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    backgroundColor: COLORS.glass,
  },

  categoryPillSelected: {
    backgroundColor: '#E6EAF0',
  },

  categoryText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },

  categoryTextSelected: {
    color: '#101319',
  },

  feedHeading: {
    paddingHorizontal: 21,
    marginTop: 34,
    marginBottom: 17,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },

  resultCount: {
    color: COLORS.muted,
    fontSize: 10,
    marginBottom: 3,
  },

  featuredHeading: {
    paddingHorizontal: 21,
    marginBottom: 12,
  },

  featuredContainer: {
    marginHorizontal: 12,
    height: 255,
    borderRadius: 23,
    overflow: 'hidden',
    backgroundColor: '#171B22',
  },

  featuredImage: {
    ...StyleSheet.absoluteFillObject,
    width: undefined,
    height: undefined,
  },

  featuredTop: {
    position: 'absolute',
    top: 13,
    left: 13,
    right: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  glassPill: {
    backgroundColor: 'rgba(10,13,18,0.48)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 22,
  },

  glassPillText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1,
  },

  playIndicator: {
    position: 'absolute',
    top: '42%',
    alignSelf: 'center',
    width: 47,
    height: 47,
    borderRadius: 24,
    backgroundColor: 'rgba(15,18,24,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  playIndicatorText: {
    color: '#FFFFFF',
    fontSize: 17,
    marginLeft: 3,
  },

  featuredInformation: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 18,
    paddingTop: 36,
    paddingBottom: 17,
    backgroundColor: 'rgba(5,7,11,0.52)',
  },

  featuredCategory: {
    color: '#D0D6E0',
    fontSize: 9,
    letterSpacing: 1.7,
    fontWeight: '700',
  },

  featuredTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.45,
    lineHeight: 25,
    marginTop: 6,
  },

  featuredChannel: {
    color: '#D0D4DB',
    fontSize: 10,
    marginTop: 7,
  },

  moreHeading: {
    paddingHorizontal: 21,
    marginTop: 35,
    marginBottom: 18,
  },

  moreDescription: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 5,
  },

  videoItem: {
    marginHorizontal: 12,
    marginBottom: 32,
  },

  videoImageContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 19,
    overflow: 'hidden',
    backgroundColor: '#171B22',
  },

  videoImage: {
    width: '100%',
    height: '100%',
  },

  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#171B22',
  },

  fallbackText: {
    color: COLORS.secondary,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 2,
  },

  durationPill: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: 'rgba(10,13,18,0.65)',
  },

  durationText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },

  imagePlay: {
    position: 'absolute',
    left: 13,
    bottom: 12,
    width: 31,
    height: 31,
    borderRadius: 18,
    backgroundColor: 'rgba(10,13,18,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  imagePlayText: {
    color: '#FFFFFF',
    fontSize: 11,
    marginLeft: 2,
  },

  videoInformation: {
    paddingHorizontal: 4,
    paddingTop: 13,
  },

  videoCategory: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
  },

  videoTitle: {
    color: COLORS.text,
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '650',
    letterSpacing: -0.3,
    marginTop: 6,
  },

  videoMetadata: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 7,
  },

  videoIndex: {
    position: 'absolute',
    right: 5,
    top: 14,
    color: '#535B68',
    fontSize: 10,
    letterSpacing: 1,
  },

  loadingContainer: {
    paddingVertical: 45,
    alignItems: 'center',
  },

  loadingText: {
    color: COLORS.secondary,
    fontSize: 11,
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
    marginTop: 9,
    textAlign: 'center',
  },

  retryButton: {
    marginTop: 18,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 25,
    backgroundColor: COLORS.glassStrong,
  },

  retryText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '600',
  },

  footerLoader: {
    paddingVertical: 25,
    alignItems: 'center',
  },

  footerSpace: {
    height: 20,
  },
});
