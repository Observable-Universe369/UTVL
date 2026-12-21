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
  surfaceRaised: '#171717',
  text: '#FFFFFF',
  secondary: '#A1A1A1',
  muted: '#666666',
  border: '#252525',
  active: '#FFFFFF',
  activeText: '#000000',
  error: '#FF7777',
};

type Video = {
  id: string;
  title: string;
  description?: string;
  thumbnail_url?: string;
  thumbnail?: string;
  channel_title?: string;
  channel?: string;
  duration?: string | number;
  category?: string;
  published_at?: string;
  view_count?: number;
  [key: string]: unknown;
};

type Session = {
  id: string;
  [key: string]: unknown;
};

type FeedResponse = {
  success?: boolean;
  videos?: Video[];
  total?: number;
  pagination?: {
    hasMore?: boolean;
    nextOffset?: number;
    total?: number;
  };
  session?: Session;
  error?: string;
  message?: string;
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

const MOODS = [
  'Curious',
  'Focused',
  'Motivated',
  'Relaxed',
];

const SITUATIONS = [
  'Free time',
  'Before studying',
  'Learning something new',
  'Exploring ideas',
];

const DIFFICULTIES = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

const GOALS = [
  'Discover knowledge',
  'Learn a skill',
  'Understand a concept',
  'Explore a subject',
];

const TIME_OPTIONS = [5, 10, 15, 20, 30, 45, 60];

async function requestJSON<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  let result: any;

  try {
    result = await response.json();
  } catch {
    throw new Error('The server returned an invalid response.');
  }

  if (!response.ok || result?.success === false) {
    throw new Error(
      result?.error ||
        result?.message ||
        `Request failed (${response.status}).`,
    );
  }

  return result as T;
}

function getThumbnail(video: Video): string | undefined {
  return video.thumbnail_url || video.thumbnail;
}

function getChannel(video: Video): string {
  return video.channel_title || video.channel || 'UT-VL';
}

function getDuration(video: Video): string {
  if (typeof video.duration === 'string') {
    return video.duration;
  }

  if (typeof video.duration === 'number') {
    const minutes = Math.floor(video.duration / 60);
    const seconds = video.duration % 60;

    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  return '';
}

function formatViews(value?: number): string {
  if (!value || value <= 0) return '';

  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M views`;
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K views`;
  }

  return `${value} views`;
}

const VideoCard = memo(
  ({
    video,
    onPress,
  }: {
    video: Video;
    onPress: (video: Video) => void;
  }) => {
    const thumbnail = getThumbnail(video);
    const duration = getDuration(video);
    const views = formatViews(video.view_count);

    return (
      <Pressable
        style={styles.videoCard}
        onPress={() => onPress(video)}
      >
        <View style={styles.thumbnailContainer}>
          {thumbnail ? (
            <Image
              source={{ uri: thumbnail }}
              style={styles.thumbnail}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.thumbnailPlaceholder}>
              <Text style={styles.placeholderText}>UT-VL</Text>
            </View>
          )}

          {duration ? (
            <View style={styles.durationBadge}>
              <Text style={styles.durationText}>{duration}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.videoInformation}>
          <View style={styles.videoText}>
            <Text style={styles.videoTitle} numberOfLines={2}>
              {video.title || 'Untitled video'}
            </Text>

            <Text style={styles.videoChannel} numberOfLines={1}>
              {getChannel(video)}
            </Text>

            {views ? (
              <Text style={styles.videoMetadata}>{views}</Text>
            ) : null}
          </View>

          <Text style={styles.videoMenu}>•••</Text>
        </View>
      </Pressable>
    );
  },
);

export default function HomeScreen() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [session, setSession] = useState<Session | null>(null);

  const [mood, setMood] = useState('Curious');
  const [situation, setSituation] = useState('Free time');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [goal, setGoal] = useState('Discover knowledge');
  const [availableTime, setAvailableTime] = useState(15);

  const [category, setCategory] = useState('All');

  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [creatingSession, setCreatingSession] = useState(false);

  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');

  const offsetRef = useRef(0);
  const requestIdRef = useRef(0);
  const fetchingMoreRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, []);

  const fetchRecommendations = useCallback(
    async ({
      reset = false,
      targetSession,
      targetCategory,
      targetSearch,
    }: {
      reset?: boolean;
      targetSession?: Session | null;
      targetCategory?: string;
      targetSearch?: string;
    } = {}) => {
      const activeSession =
        targetSession !== undefined ? targetSession : session;

      if (!activeSession?.id) {
        return;
      }

      if (!reset && fetchingMoreRef.current) {
        return;
      }

      const requestId = ++requestIdRef.current;
      const requestedOffset = reset ? 0 : offsetRef.current;

      if (reset) {
        fetchingMoreRef.current = false;
        setLoading(true);
        setHasMore(false);
        offsetRef.current = 0;
      } else {
        fetchingMoreRef.current = true;
        setLoadingMore(true);
      }

      setError('');

      const activeCategory =
        targetCategory !== undefined ? targetCategory : category;

      const activeSearch =
        targetSearch !== undefined ? targetSearch : appliedSearch;

      try {
        const params = new URLSearchParams();

        params.set('session_id', activeSession.id);
        params.set('limit', String(PAGE_SIZE));
        params.set('offset', String(requestedOffset));

        if (activeCategory !== 'All') {
          params.set('category', activeCategory);
        }

        if (activeSearch.trim()) {
          params.set('q', activeSearch.trim());
        }

        const result = await requestJSON<FeedResponse>(
          `/api/recommendations?${params.toString()}`,
        );

        if (
          !mountedRef.current ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        const incomingVideos = Array.isArray(result.videos)
          ? result.videos
          : [];

        setVideos(previous => {
          if (reset) {
            return incomingVideos;
          }

          const existingIds = new Set(
            previous.map(video => video.id),
          );

          const uniqueIncoming = incomingVideos.filter(
            video => !existingIds.has(video.id),
          );

          return [...previous, ...uniqueIncoming];
        });

        const nextOffset =
          typeof result.pagination?.nextOffset === 'number'
            ? result.pagination.nextOffset
            : requestedOffset + incomingVideos.length;

        offsetRef.current = nextOffset;

        setHasMore(
          result.pagination?.hasMore === true &&
            incomingVideos.length > 0,
        );
      } catch (err) {
        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load recommendations.',
          );
        }
      } finally {
        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          setLoading(false);
          setLoadingMore(false);
          setRefreshing(false);
          fetchingMoreRef.current = false;
        }
      }
    },
    [session, category, appliedSearch],
  );

  const createLearningSession = useCallback(async () => {
    setCreatingSession(true);
    setError('');

    try {
      const result = await requestJSON<{
        success?: boolean;
        session?: Session;
      }>('/api/recommendations/sessions', {
        method: 'POST',
        body: JSON.stringify({
          mood,
          situation,
          difficulty,
          goal,
          available_time_minutes: availableTime,
        }),
      });

      if (!result.session?.id) {
        throw new Error('The server did not return a valid session.');
      }

      if (!mountedRef.current) return;

      setSession(result.session);
      setCategory('All');
      setSearch('');
      setAppliedSearch('');
      setVideos([]);
      offsetRef.current = 0;

      await fetchRecommendations({
        reset: true,
        targetSession: result.session,
        targetCategory: 'All',
        targetSearch: '',
      });
    } catch (err) {
      if (mountedRef.current) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to start your learning session.',
        );
      }
    } finally {
      if (mountedRef.current) {
        setCreatingSession(false);
      }
    }
  }, [
    mood,
    situation,
    difficulty,
    goal,
    availableTime,
    fetchRecommendations,
  ]);

  const loadMore = useCallback(() => {
    if (
      !session ||
      loading ||
      loadingMore ||
      fetchingMoreRef.current ||
      !hasMore
    ) {
      return;
    }

    fetchRecommendations({ reset: false });
  }, [
    session,
    loading,
    loadingMore,
    hasMore,
    fetchRecommendations,
  ]);

  const refreshFeed = useCallback(async () => {
    if (!session) return;

    setRefreshing(true);

    await fetchRecommendations({ reset: true });
  }, [session, fetchRecommendations]);

  const applySearch = useCallback(() => {
    Keyboard.dismiss();

    setAppliedSearch(search.trim());
    offsetRef.current = 0;

    fetchRecommendations({
      reset: true,
      targetSearch: search.trim(),
    });
  }, [search, fetchRecommendations]);

  const clearSearch = useCallback(() => {
    setSearch('');
    setAppliedSearch('');
    offsetRef.current = 0;

    fetchRecommendations({
      reset: true,
      targetSearch: '',
    });
  }, [fetchRecommendations]);

  const selectCategory = useCallback(
    (nextCategory: string) => {
      setCategory(nextCategory);
      offsetRef.current = 0;

      fetchRecommendations({
        reset: true,
        targetCategory: nextCategory,
      });
    },
    [fetchRecommendations],
  );

  const openVideo = useCallback((video: Video) => {
    if (!video.id) return;

    router.push({
      pathname: '/video',
      params: {
        id: video.id,
        title: video.title || 'Video',
      },
    });
  }, []);

  const renderVideo = useCallback(
    ({ item }: { item: Video }) => (
      <VideoCard video={item} onPress={openVideo} />
    ),
    [openVideo],
  );

  const renderOptionGroup = (
    title: string,
    options: string[],
    selected: string,
    onSelect: (value: string) => void,
  ) => (
    <View style={styles.optionSection}>
      <Text style={styles.sectionLabel}>{title}</Text>

      <View style={styles.optionList}>
        {options.map(option => {
          const active = selected === option;

          return (
            <Pressable
              key={option}
              onPress={() => onSelect(option)}
              style={[
                styles.optionChip,
                active && styles.optionChipActive,
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  active && styles.optionTextActive,
                ]}
              >
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  const renderTimeOptions = () => (
    <View style={styles.optionSection}>
      <Text style={styles.sectionLabel}>Available time</Text>

      <View style={styles.optionList}>
        {TIME_OPTIONS.map(time => {
          const active = availableTime === time;

          return (
            <Pressable
              key={time}
              onPress={() => setAvailableTime(time)}
              style={[
                styles.optionChip,
                active && styles.optionChipActive,
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  active && styles.optionTextActive,
                ]}
              >
                {time} min
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  const header = useMemo(
    () => (
      <View>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>UT-VL</Text>
            <Text style={styles.tagline}>
              Use of Time for Value of Life
            </Text>
          </View>
        </View>

        {!session ? (
          <View style={styles.setupContainer}>
            <Text style={styles.heading}>
              Discover something valuable.
            </Text>

            <Text style={styles.description}>
              Tell us what you want from your time. UT-VL will
              help you discover relevant learning videos.
            </Text>

            {renderOptionGroup(
              'How are you feeling?',
              MOODS,
              mood,
              setMood,
            )}

            {renderOptionGroup(
              'What are you doing?',
              SITUATIONS,
              situation,
              setSituation,
            )}

            {renderOptionGroup(
              'Choose your level',
              DIFFICULTIES,
              difficulty,
              setDifficulty,
            )}

            {renderOptionGroup(
              'What is your goal?',
              GOALS,
              goal,
              setGoal,
            )}

            {renderTimeOptions()}

            <Pressable
              style={[
                styles.primaryButton,
                creatingSession && styles.disabledButton,
              ]}
              onPress={createLearningSession}
              disabled={creatingSession}
            >
              {creatingSession ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  Discover videos
                </Text>
              )}
            </Pressable>
          </View>
        ) : (
          <View style={styles.feedHeader}>
            <Text style={styles.heading}>Discover</Text>

            <Text style={styles.description}>
              Explore ideas, knowledge and useful videos.
            </Text>

            <View style={styles.searchContainer}>
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Discover something valuable..."
                placeholderTextColor={COLORS.muted}
                style={styles.searchInput}
                returnKeyType="search"
                onSubmitEditing={applySearch}
                autoCorrect={false}
                autoCapitalize="none"
              />

              {search.length > 0 ? (
                <Pressable
                  onPress={clearSearch}
                  style={styles.clearButton}
                >
                  <Text style={styles.clearButtonText}>×</Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={applySearch}
                style={styles.searchButton}
              >
                <Text style={styles.searchButtonText}>Search</Text>
              </Pressable>
            </View>

            <FlatList
              horizontal
              data={CATEGORIES}
              keyExtractor={item => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const active = category === item;

                return (
                  <Pressable
                    onPress={() => selectCategory(item)}
                    style={[
                      styles.categoryChip,
                      active && styles.categoryChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        active && styles.categoryTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              }}
            />

            <View style={styles.feedSectionHeader}>
              <Text style={styles.feedSectionTitle}>
                Recommended for you
              </Text>

              <Pressable
                onPress={() => {
                  setSession(null);
                  setVideos([]);
                  setError('');
                  setCategory('All');
                  setSearch('');
                  setAppliedSearch('');
                  offsetRef.current = 0;
                  requestIdRef.current += 1;
                }}
              >
                <Text style={styles.changePreferences}>
                  New session
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>

            {session ? (
              <Pressable
                onPress={() => fetchRecommendations({ reset: true })}
              >
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {session && loading && videos.length === 0 ? (
          <View style={styles.initialLoading}>
            <ActivityIndicator
              size="large"
              color={COLORS.text}
            />
            <Text style={styles.loadingText}>
              Finding valuable videos...
            </Text>
          </View>
        ) : null}

        {session && !loading && videos.length === 0 && !error ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              No videos found
            </Text>
            <Text style={styles.emptyDescription}>
              Try another category or search term.
            </Text>
          </View>
        ) : null}
      </View>
    ),
    [
      session,
      mood,
      situation,
      difficulty,
      goal,
      availableTime,
      creatingSession,
      search,
      category,
      loading,
      videos.length,
      error,
      applySearch,
      clearSearch,
      selectCategory,
      createLearningSession,
      fetchRecommendations,
    ],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />

      <FlatList
        data={session ? videos : []}
        keyExtractor={item => item.id}
        renderItem={renderVideo}
        ListHeaderComponent={header}
        ListFooterComponent={
          session && loadingMore ? (
            <View style={styles.footerLoading}>
              <ActivityIndicator color={COLORS.text} />
              <Text style={styles.loadingText}>
                Loading more videos...
              </Text>
            </View>
          ) : null
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onEndReached={loadMore}
        onEndReachedThreshold={0.6}
        refreshControl={
          session ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refreshFeed}
              tintColor={COLORS.text}
              colors={[COLORS.text]}
              progressBackgroundColor={COLORS.surface}
            />
          ) : undefined
        }
        initialNumToRender={5}
        maxToRenderPerBatch={6}
        windowSize={7}
        removeClippedSubviews
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  listContent: {
    paddingBottom: 36,
  },

  header: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  brand: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.8,
  },

  tagline: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 3,
  },

  setupContainer: {
    paddingHorizontal: 18,
    paddingTop: 26,
    paddingBottom: 28,
  },

  heading: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.8,
  },

  description: {
    color: COLORS.secondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 9,
    marginBottom: 24,
  },

  optionSection: {
    marginBottom: 23,
  },

  sectionLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 11,
  },

  optionList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  optionChip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },

  optionChipActive: {
    backgroundColor: COLORS.active,
    borderColor: COLORS.active,
  },

  optionText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },

  optionTextActive: {
    color: COLORS.activeText,
  },

  primaryButton: {
    height: 52,
    borderRadius: 10,
    backgroundColor: COLORS.active,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },

  disabledButton: {
    opacity: 0.6,
  },

  primaryButtonText: {
    color: COLORS.activeText,
    fontSize: 15,
    fontWeight: '800',
  },

  feedHeader: {
    paddingHorizontal: 18,
    paddingTop: 24,
  },

  searchContainer: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingLeft: 13,
    marginBottom: 19,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    paddingVertical: 12,
  },

  clearButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  clearButtonText: {
    color: COLORS.secondary,
    fontSize: 22,
  },

  searchButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },

  searchButtonText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },

  categoryList: {
    gap: 8,
    paddingBottom: 20,
  },

  categoryChip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },

  categoryChipActive: {
    backgroundColor: COLORS.active,
    borderColor: COLORS.active,
  },

  categoryText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },

  categoryTextActive: {
    color: COLORS.activeText,
  },

  feedSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  feedSectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },

  changePreferences: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },

  videoCard: {
    marginBottom: 23,
  },

  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
    position: 'relative',
  },

  thumbnail: {
    width: '100%',
    height: '100%',
  },

  thumbnailPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceRaised,
  },

  placeholderText: {
    color: COLORS.muted,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 2,
  },

  durationBadge: {
    position: 'absolute',
    right: 9,
    bottom: 9,
    backgroundColor: '#000000CC',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },

  durationText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '700',
  },

  videoInformation: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingTop: 11,
    alignItems: 'flex-start',
  },

  videoText: {
    flex: 1,
    paddingRight: 10,
  },

  videoTitle: {
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },

  videoChannel: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 6,
  },

  videoMetadata: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },

  videoMenu: {
    color: COLORS.secondary,
    fontSize: 17,
    paddingHorizontal: 4,
  },

  initialLoading: {
    paddingVertical: 45,
    alignItems: 'center',
    gap: 12,
  },

  loadingText: {
    color: COLORS.secondary,
    fontSize: 12,
  },

  footerLoading: {
    paddingVertical: 24,
    alignItems: 'center',
    gap: 10,
  },

  emptyContainer: {
    paddingHorizontal: 22,
    paddingVertical: 38,
    alignItems: 'center',
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
  },

  emptyDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 7,
    textAlign: 'center',
  },

  errorContainer: {
    marginHorizontal: 18,
    marginVertical: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#5B2929',
    backgroundColor: '#1B1010',
    borderRadius: 9,
  },

  errorText: {
    color: COLORS.error,
    fontSize: 12,
    lineHeight: 18,
  },

  retryText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 10,
  },
});
