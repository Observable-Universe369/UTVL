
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

const API_URL =
  'https://utvl-edge-api.irraakfinance.workers.dev';

const PAGE_SIZE = 20;

const COLORS = {
  background: '#000000',
  surface: '#101010',
  surfaceLight: '#181818',
  border: '#252525',
  text: '#FFFFFF',
  secondary: '#A1A1A1',
  muted: '#666666',
};

type Video = {
  video_id?: string;
  youtube_id?: string;
  title?: string;
  description?: string;
  thumbnail_url?: string;
  source_url?: string;
  category?: string;
  topics?: string | string[];
  language?: string;
  channel_name?: string;
  duration_seconds?: number;
  usefulness_score?: number;
  quality_score?: number;
  relevance_score?: number;
  featured?: boolean;
  [key: string]: any;
};

type Session = {
  session_id: string;
};

type FeedResponse = {
  success?: boolean;
  error?: string;
  videos?: Video[];
  count?: number;
  total?: number;
  pagination?: {
    hasMore?: boolean;
    nextOffset?: number | null;
  };
};

const CATEGORIES = [
  'For You',
  'AI',
  'Science',
  'Technology',
  'Computer Science',
  'Business',
  'Finance',
  'Mathematics',
  'Physics',
];

const MOODS = [
  'Focused',
  'Curious',
  'Relaxed',
  'Low energy',
];

const SITUATIONS = [
  'Studying',
  'Building a project',
  'Preparing for an exam',
  'Exploring freely',
  'Taking a short break',
];

const DIFFICULTIES = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
];

const GOALS = [
  'Learn something',
  'Build a skill',
  'Solve problems',
  'Explore ideas',
];

const TIME_OPTIONS = [5, 10, 20, 30, 60];

function normalize(value: unknown): string {
  return String(value ?? '').toLowerCase().trim();
}

function getVideoKey(video: Video): string {
  return String(
    video.video_id ??
    video.youtube_id ??
    video.source_url ??
    video.title ??
    ''
  );
}

function getVideoId(video: Video): string | null {
  if (video.youtube_id) return video.youtube_id;
  if (video.video_id) return video.video_id;

  const url = video.source_url ?? '';

  const match = String(url).match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );

  return match?.[1] ?? null;
}

function getThumbnail(video: Video): string | undefined {
  if (video.thumbnail_url) return video.thumbnail_url;

  const id = getVideoId(video);

  return id
    ? `https://img.youtube.com/vi/${id}/hqdefault.jpg`
    : undefined;
}

function formatDuration(seconds?: number): string {
  if (
    typeof seconds !== 'number' ||
    !Number.isFinite(seconds) ||
    seconds <= 0
  ) {
    return '';
  }

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${minutes}:${String(remaining).padStart(2, '0')}`;
}

async function requestJSON<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  let result: any;

  try {
    result = await response.json();
  } catch {
    throw new Error('The server returned an invalid response.');
  }

  if (!response.ok || result.success === false) {
    throw new Error(
      result.error || `Request failed (${response.status}).`
    );
  }

  return result as T;
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text
        style={[
          styles.chipText,
          selected && styles.chipTextSelected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const VideoCard = memo(function VideoCard({
  video,
  onPress,
}: {
  video: Video;
  onPress: (video: Video) => void;
}) {
  const thumbnail = getThumbnail(video);
  const duration = formatDuration(video.duration_seconds);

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

        {!!duration && (
          <View style={styles.durationBadge}>
            <Text style={styles.durationText}>{duration}</Text>
          </View>
        )}
      </View>

      <View style={styles.videoInformation}>
        <Text style={styles.videoTitle} numberOfLines={2}>
          {video.title || 'Untitled video'}
        </Text>

        {!!video.channel_name && (
          <Text style={styles.channelText} numberOfLines={1}>
            {video.channel_name}
          </Text>
        )}

        {!!video.category && (
          <Text style={styles.categoryText}>
            {video.category}
          </Text>
        )}
      </View>
    </Pressable>
  );
});

export default function HomeScreen() {
  const [videos, setVideos] = useState<Video[]>([]);

  const [mood, setMood] = useState('');
  const [situation, setSituation] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [goal, setGoal] = useState('');
  const [availableTime, setAvailableTime] = useState<number | null>(null);

  const [session, setSession] = useState<Session | null>(null);

  const [category, setCategory] = useState('For You');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const [loading, setLoading] = useState(false);
  const [creatingSession, setCreatingSession] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState('');
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);

  const offsetRef = useRef(0);
  const requestIdRef = useRef(0);
  const sessionRequestRef = useRef(false);
  const mountedRef = useRef(true);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, []);

  const preferencesComplete =
    !!mood &&
    !!situation &&
    !!difficulty &&
    !!goal &&
    availableTime !== null;

  const fetchRecommendations = useCallback(
    async (
      sessionId: string,
      selectedCategory: string,
      query: string,
      reset: boolean
    ) => {
      const requestId = ++requestIdRef.current;

      if (reset) {
        offsetRef.current = 0;
        setVideos([]);
        setLoading(true);
        setError('');
        setHasMore(false);
      } else {
        setLoadingMore(true);
      }

      const requestedOffset = reset ? 0 : offsetRef.current;

      try {
        const params = new URLSearchParams({
          session_id: sessionId,
          limit: String(PAGE_SIZE),
          offset: String(requestedOffset),
        });

        if (selectedCategory !== 'For You') {
          params.set('category', selectedCategory);
        }

        if (query.trim()) {
          params.set('search', query.trim());
        }

        const result = await requestJSON<FeedResponse>(
          `${API_URL}/api/recommendations?${params.toString()}`
        );

        if (
          !mountedRef.current ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        if (!Array.isArray(result.videos)) {
          throw new Error('Invalid recommendation response.');
        }

        const incoming = result.videos;

        setVideos(previous => {
          if (reset) return incoming;

          const existing = new Set(
            previous.map(getVideoKey)
          );

          return [
            ...previous,
            ...incoming.filter(
              video => !existing.has(getVideoKey(video))
            ),
          ];
        });

        offsetRef.current = requestedOffset + incoming.length;

        setHasMore(
          result.pagination?.hasMore === true
        );

        setTotal(
          typeof result.total === 'number'
            ? result.total
            : incoming.length
        );
      } catch (err: any) {
        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          setError(
            err?.message || 'Unable to retrieve recommendations.'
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
        }
      }
    },
    []
  );

  useEffect(() => {
    if (!session) return;

    fetchRecommendations(
      session.session_id,
      category,
      appliedSearch,
      true
    );
  }, [
    session,
    category,
    appliedSearch,
    reloadKey,
    fetchRecommendations,
  ]);

  const createLearningSession = useCallback(async () => {
    if (!preferencesComplete || sessionRequestRef.current) {
      return;
    }

    sessionRequestRef.current = true;
    setCreatingSession(true);
    setError('');

    try {
      const result = await requestJSON<{
        success: boolean;
        session: Session;
      }>(
        `${API_URL}/api/recommendations/sessions`,
        {
          method: 'POST',
          body: JSON.stringify({
            mood,
            situation,
            difficulty,
            goal,
            available_time_minutes: availableTime,
          }),
        }
      );

      if (!result.session?.session_id) {
        throw new Error('The server did not return a session ID.');
      }

      if (!mountedRef.current) return;

      setSession(result.session);
      setCategory('For You');
      setSearch('');
      setAppliedSearch('');
      setVideos([]);
    } catch (err: any) {
      if (mountedRef.current) {
        setError(
          err?.message || 'Unable to create your learning session.'
        );
      }
    } finally {
      sessionRequestRef.current = false;

      if (mountedRef.current) {
        setCreatingSession(false);
      }
    }
  }, [
    preferencesComplete,
    mood,
    situation,
    difficulty,
    goal,
    availableTime,
  ]);

  const loadMore = useCallback(() => {
    if (
      !session ||
      !hasMore ||
      loading ||
      loadingMore
    ) {
      return;
    }

    fetchRecommendations(
      session.session_id,
      category,
      appliedSearch,
      false
    );
  }, [
    session,
    hasMore,
    loading,
    loadingMore,
    category,
    appliedSearch,
    fetchRecommendations,
  ]);

  const refresh = useCallback(() => {
    if (!session) return;

    setRefreshing(true);
    setReloadKey(value => value + 1);
  }, [session]);

  const submitSearch = useCallback(() => {
    Keyboard.dismiss();
    setAppliedSearch(search.trim());
  }, [search]);

  const openVideo = useCallback((video: Video) => {
    const id = getVideoId(video);

    if (!id) {
      setError('This video does not have a supported video ID.');
      return;
    }

    router.push({
      pathname: '/video',
      params: {
        id,
        title: video.title ?? '',
      },
    });
  }, []);

  const renderPreferenceGroup = (
    title: string,
    options: string[],
    selected: string,
    onSelect: (value: string) => void
  ) => (
    <View style={styles.preferenceGroup}>
      <Text style={styles.preferenceLabel}>{title}</Text>

      <View style={styles.chipContainer}>
        {options.map(option => (
          <Chip
            key={option}
            label={option}
            selected={selected === option}
            onPress={() => onSelect(option)}
          />
        ))}
      </View>
    </View>
  );

  const renderSessionSetup = () => (
    <View style={styles.personalizationPanel}>
      <Text style={styles.panelTitle}>
        Your learning session
      </Text>

      <Text style={styles.panelDescription}>
        Tell UT-VL what you need right now. Your recommendations
        will be ranked using these session preferences.
      </Text>

      {renderPreferenceGroup(
        '01. How are you feeling?',
        MOODS,
        mood,
        setMood
      )}

      {renderPreferenceGroup(
        '02. What is your current situation?',
        SITUATIONS,
        situation,
        setSituation
      )}

      {renderPreferenceGroup(
        '03. Choose your difficulty level',
        DIFFICULTIES,
        difficulty,
        setDifficulty
      )}

      {renderPreferenceGroup(
        '04. What do you want to accomplish?',
        GOALS,
        goal,
        setGoal
      )}

      <View style={styles.preferenceGroup}>
        <Text style={styles.preferenceLabel}>
          05. How much time do you have?
        </Text>

        <View style={styles.chipContainer}>
          {TIME_OPTIONS.map(minutes => (
            <Chip
              key={minutes}
              label={`${minutes} min`}
              selected={availableTime === minutes}
              onPress={() => setAvailableTime(minutes)}
            />
          ))}
        </View>
      </View>

      <Pressable
        style={[
          styles.startButton,
          (!preferencesComplete || creatingSession) &&
            styles.startButtonDisabled,
        ]}
        disabled={!preferencesComplete || creatingSession}
        onPress={createLearningSession}
      >
        {creatingSession ? (
          <ActivityIndicator color="#000000" />
        ) : (
          <Text style={styles.startButtonText}>
            Build my learning feed
          </Text>
        )}
      </Pressable>

      <Text style={styles.setupFootnote}>
        All five preferences are required for each new session.
      </Text>
    </View>
  );

  const header = useMemo(() => (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <View>
          <Text style={styles.brand}>UT-VL</Text>
          <Text style={styles.tagline}>
            Use your time for value.
          </Text>
        </View>
      </View>

      {renderSessionSetup()}

      {session && (
        <>
          <View style={styles.activeSessionRow}>
            <View>
              <Text style={styles.activeSessionTitle}>
                Your personalized feed
              </Text>

              <Text style={styles.feedSubtitle}>
                {mood} · {difficulty} · {availableTime} min
              </Text>
            </View>

            <Pressable
              style={styles.changeSessionButton}
              onPress={() => {
                setSession(null);
                setVideos([]);
                setError('');
                setSearch('');
                setAppliedSearch('');
                setCategory('For You');
                setMood('');
                setSituation('');
                setDifficulty('');
                setGoal('');
                setAvailableTime(null);
              }}
            >
              <Text style={styles.changeSessionText}>
                New session
              </Text>
            </Pressable>
          </View>

          <TextInput
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={submitSearch}
            placeholder="Discover something valuable..."
            placeholderTextColor={COLORS.muted}
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
          />

          <Text style={styles.sectionTitle}>
            Explore categories
          </Text>

          <FlatList
            horizontal
            data={CATEGORIES}
            keyExtractor={item => item}
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <Chip
                label={item}
                selected={category === item}
                onPress={() => {
                  Keyboard.dismiss();
                  setCategory(item);
                }}
              />
            )}
          />

          <View style={styles.feedHeading}>
            <View>
              <Text style={styles.sectionTitle}>
                Recommended for you
              </Text>

              <Text style={styles.feedSubtitle}>
                Ranked using your current learning session
              </Text>
            </View>

            <Text style={styles.resultCount}>
              {total}
            </Text>
          </View>
        </>
      )}
    </View>
  ), [
    session,
    mood,
    difficulty,
    availableTime,
    search,
    category,
    total,
    creatingSession,
    preferencesComplete,
    createLearningSession,
  ]);

  const renderItem = useCallback(
    ({ item }: { item: Video }) => (
      <VideoCard
        video={item}
        onPress={openVideo}
      />
    ),
    [openVideo]
  );

  const keyExtractor = useCallback(
    (item: Video) => getVideoKey(item),
    []
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#000000"
      />

      <FlatList
        data={session ? videos : []}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={header}
        contentContainerStyle={styles.feedContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor="#FFFFFF"
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {creatingSession || loading ? (
              <>
                <ActivityIndicator
                  size="large"
                  color="#FFFFFF"
                />

                <Text style={styles.emptyDescription}>
                  Preparing your recommendations...
                </Text>
              </>
            ) : error ? (
              <>
                <Text style={styles.emptyTitle}>
                  Something went wrong
                </Text>

                <Text style={styles.emptyDescription}>
                  {error}
                </Text>

                <Pressable
                  style={styles.retryButton}
                  onPress={() => {
                    if (session) {
                      refresh();
                    } else {
                      setError('');
                    }
                  }}
                >
                  <Text style={styles.retryText}>
                    Try again
                  </Text>
                </Pressable>
              </>
            ) : session ? (
              <>
                <Text style={styles.emptyTitle}>
                  No matching videos
                </Text>

                <Text style={styles.emptyDescription}>
                  Try another category or search term.
                </Text>
              </>
            ) : null}
          </View>
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator
              style={styles.footerLoader}
              color="#FFFFFF"
            />
          ) : (
            <View style={styles.footerSpace} />
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  feedContent: {
    paddingBottom: 30,
  },

  header: {
    paddingTop: 12,
  },

  brandRow: {
    paddingHorizontal: 18,
    paddingBottom: 18,
  },

  brand: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: 1,
  },

  tagline: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 3,
  },

  personalizationPanel: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    marginHorizontal: 15,
    padding: 15,
    marginBottom: 24,
  },

  panelTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
  },

  panelDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 8,
  },

  preferenceGroup: {
    marginTop: 15,
  },

  preferenceLabel: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
  },

  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  chip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
    marginBottom: 8,
  },

  chipSelected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },

  chipText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },

  chipTextSelected: {
    color: '#000000',
  },

  startButton: {
    minHeight: 48,
    marginTop: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  startButtonDisabled: {
    opacity: 0.4,
  },

  startButtonText: {
    color: '#000000',
    fontWeight: '800',
    fontSize: 14,
  },

  setupFootnote: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 12,
  },

  activeSessionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 17,
    marginBottom: 18,
  },

  activeSessionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
  },

  feedSubtitle: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 5,
  },

  changeSessionButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },

  changeSessionText: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '600',
  },

  searchInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    height: 48,
    borderRadius: 12,
    marginHorizontal: 16,
    paddingHorizontal: 15,
    fontSize: 14,
    marginBottom: 22,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    paddingHorizontal: 17,
    marginBottom: 10,
  },

  horizontalList: {
    paddingHorizontal: 14,
    paddingBottom: 20,
  },

  feedHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: 18,
    marginBottom: 12,
  },

  resultCount: {
    color: COLORS.secondary,
    fontSize: 12,
  },

  videoCard: {
    marginHorizontal: 15,
    marginBottom: 22,
  },

  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },

  thumbnail: {
    width: '100%',
    height: '100%',
  },

  thumbnailPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  placeholderText: {
    color: COLORS.secondary,
    fontWeight: '800',
    fontSize: 20,
  },

  durationBadge: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    backgroundColor: '#000000',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 5,
  },

  durationText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },

  videoInformation: {
    paddingTop: 10,
    paddingHorizontal: 2,
  },

  videoTitle: {
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
  },

  channelText: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },

  categoryText: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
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
  },

  emptyDescription: {
    color: COLORS.secondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 20,
  },

  retryButton: {
    marginTop: 17,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },

  retryText: {
    color: '#000000',
    fontWeight: '700',
  },

  footerLoader: {
    marginVertical: 25,
  },

  footerSpace: {
    height: 25,
  },
});
