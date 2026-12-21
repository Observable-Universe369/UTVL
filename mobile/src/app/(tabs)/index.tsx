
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
  Linking,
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

const API_URL = 'https://utvl-edge-api.irraakfinance.workers.dev/api/videos';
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
  id?: string | number;
  video_id?: string;
  youtube_id?: string;
  title?: string;
  description?: string;
  thumbnail?: string;
  thumbnail_url?: string;
  url?: string;
  video_url?: string;
  embed_url?: string;
  source?: string;
  category?: string;
  duration?: number | string;
  duration_seconds?: number;
  channel?: string;
  channel_title?: string;
  [key: string]: any;
};

type FeedResponse = {
  videos?: Video[];
  data?: Video[];
  results?: Video[];
  total?: number;
  count?: number;
  hasMore?: boolean;
  has_more?: boolean;
  [key: string]: any;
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
  { label: 'Focused', terms: ['programming', 'mathematics', 'science', 'coding', 'algorithm', 'deep learning'] },
  { label: 'Curious', terms: ['discovery', 'space', 'astronomy', 'history', 'research', 'universe'] },
  { label: 'Relaxed', terms: ['nature', 'documentary', 'design', 'creativity', 'explained'] },
  { label: 'Low energy', terms: ['beginner', 'basics', 'introduction', 'simple', 'explained'] },
];

const GOALS = [
  { label: 'Learn something', terms: ['learn', 'lesson', 'lecture', 'explained', 'introduction', 'basics'] },
  { label: 'Build a skill', terms: ['tutorial', 'project', 'programming', 'coding', 'practical', 'build'] },
  { label: 'Solve problems', terms: ['problem', 'challenge', 'algorithm', 'mathematics', 'solution', 'puzzle'] },
  { label: 'Explore ideas', terms: ['discovery', 'research', 'theory', 'ideas', 'future', 'universe'] },
];

const TIME_OPTIONS = [
  { label: '5 min', minutes: 5 },
  { label: '10 min', minutes: 10 },
  { label: '20 min', minutes: 20 },
  { label: '30 min', minutes: 30 },
  { label: '60 min', minutes: 60 },
];

const normalize = (value: unknown) =>
  String(value ?? '').toLowerCase().trim();

const getVideoText = (video: Video) =>
  normalize([
    video.title,
    video.description,
    video.category,
    video.channel,
    video.channel_title,
    video.source,
    video.tags,
  ].join(' '));

const getVideoKey = (video: Video) =>
  String(
    video.id ??
    video.video_id ??
    video.youtube_id ??
    video.url ??
    video.video_url ??
    video.title ??
    Math.random()
  );

const getThumbnail = (video: Video) =>
  video.thumbnail_url ??
  video.thumbnail ??
  (video.youtube_id
    ? `https://img.youtube.com/vi/${video.youtube_id}/hqdefault.jpg`
    : undefined);

const getVideoId = (video: Video) => {
  if (video.youtube_id) return video.youtube_id;
  if (video.video_id) return video.video_id;

  const url = video.url ?? video.video_url ?? video.embed_url ?? '';
  const match = String(url).match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );

  return match?.[1] ?? null;
};

const getDuration = (video: Video): number | null => {
  if (typeof video.duration_seconds === 'number') {
    return video.duration_seconds;
  }

  if (typeof video.duration === 'number') {
    return video.duration;
  }

  if (typeof video.duration === 'string') {
    const value = video.duration.trim();

    if (/^\d+$/.test(value)) return Number(value);

    const parts = value.split(':').map(Number);

    if (parts.length === 2 && parts.every(Number.isFinite)) {
      return parts[0] * 60 + parts[1];
    }

    if (parts.length === 3 && parts.every(Number.isFinite)) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
  }

  return null;
};

const formatDuration = (video: Video) => {
  const seconds = getDuration(video);

  if (seconds === null) return '';

  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${minutes}:${String(remaining).padStart(2, '0')}`;
};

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
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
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
  const duration = formatDuration(video);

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

        {!!(video.channel_title || video.channel) && (
          <Text style={styles.channelText} numberOfLines={1}>
            {video.channel_title || video.channel}
          </Text>
        )}

        {!!video.category && (
          <Text style={styles.categoryText} numberOfLines={1}>
            {video.category}
          </Text>
        )}
      </View>
    </Pressable>
  );
});

export default function HomeScreen() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('For You');
  const [mood, setMood] = useState('Curious');
  const [goal, setGoal] = useState('Learn something');
  const [availableTime, setAvailableTime] = useState(20);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const [hasMore, setHasMore] = useState(true);

  const offsetRef = useRef(0);
  const requestRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadVideos = useCallback(async (reset = false) => {
    if (requestRef.current) return;
    if (!reset && !hasMore) return;

    requestRef.current = true;

    if (reset) {
      setLoading(true);
      setError('');
    } else {
      setLoadingMore(true);
    }

    const requestedOffset = reset ? 0 : offsetRef.current;

    try {
      const response = await fetch(
        `${API_URL}?limit=${PAGE_SIZE}&offset=${requestedOffset}`
      );

      if (!response.ok) {
        throw new Error(`Feed request failed (${response.status})`);
      }

      const result: FeedResponse = await response.json();

      const incoming =
        result.videos ??
        result.data ??
        result.results ??
        [];

      if (!Array.isArray(incoming)) {
        throw new Error('Invalid feed response.');
      }

      if (!mountedRef.current) return;

      setVideos(previous => {
        if (reset) return incoming;

        const existingKeys = new Set(previous.map(getVideoKey));
        const uniqueIncoming = incoming.filter(
          video => !existingKeys.has(getVideoKey(video))
        );

        return [...previous, ...uniqueIncoming];
      });

      offsetRef.current = requestedOffset + incoming.length;

      const more =
        typeof result.hasMore === 'boolean'
          ? result.hasMore
          : typeof result.has_more === 'boolean'
            ? result.has_more
            : incoming.length === PAGE_SIZE;

      setHasMore(more);
    } catch (err: any) {
      if (mountedRef.current) {
        setError(err?.message || 'Unable to load videos.');
      }
    } finally {
      requestRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    }
  }, [hasMore]);

  useEffect(() => {
    loadVideos(true);
  }, []);

  const refresh = useCallback(() => {
    offsetRef.current = 0;
    setHasMore(true);
    setRefreshing(true);
    loadVideos(true);
  }, [loadVideos]);

  const selectedMood = MOODS.find(item => item.label === mood);
  const selectedGoal = GOALS.find(item => item.label === goal);

  const recommendedVideos = useMemo(() => {
    const query = normalize(search);

    const filtered = videos.filter(video => {
      const content = getVideoText(video);

      if (query && !content.includes(query)) return false;

      if (category !== 'For You') {
        const categoryName = normalize(category);

        if (
          !content.includes(categoryName) &&
          !normalize(video.category).includes(categoryName)
        ) {
          return false;
        }
      }

      return true;
    });

    const ranked = filtered.map((video, index) => {
      const content = getVideoText(video);
      let score = 0;

      selectedMood?.terms.forEach(term => {
        if (content.includes(term)) score += 3;
      });

      selectedGoal?.terms.forEach(term => {
        if (content.includes(term)) score += 4;
      });

      const duration = getDuration(video);

      if (duration !== null) {
        const targetSeconds = availableTime * 60;

        if (duration <= targetSeconds) {
          score += 5;
          score += Math.max(
            0,
            2 - Math.abs(targetSeconds - duration) / targetSeconds
          );
        } else {
          score -= Math.min(5, (duration - targetSeconds) / 600);
        }
      }

      if (video.category && category !== 'For You') {
        score += 2;
      }

      return { video, score, index };
    });

    ranked.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.index - b.index;
    });

    return ranked.map(item => item.video);
  }, [
    videos,
    search,
    category,
    mood,
    goal,
    availableTime,
    selectedMood,
    selectedGoal,
  ]);

  const openVideo = useCallback((video: Video) => {
    const videoId = getVideoId(video);

    if (videoId) {
      router.push({
        pathname: '/video',
        params: {
          id: videoId,
          title: video.title ?? '',
        },
      });
      return;
    }

    const url = video.url ?? video.video_url ?? video.embed_url;

    if (url) {
      Linking.openURL(String(url)).catch(() => {});
    }
  }, []);

  const renderHeader = useCallback(() => (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <View>
          <Text style={styles.brand}>UT-VL</Text>
          <Text style={styles.tagline}>Use your time for value.</Text>
        </View>
      </View>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Discover something valuable..."
        placeholderTextColor={COLORS.muted}
        style={styles.searchInput}
        returnKeyType="search"
        autoCorrect={false}
      />

      <Text style={styles.sectionTitle}>Explore categories</Text>

      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={item => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
        renderItem={({ item }) => (
          <Chip
            label={item}
            selected={category === item}
            onPress={() => setCategory(item)}
          />
        )}
      />

      <View style={styles.personalizationPanel}>
        <Text style={styles.panelTitle}>Your learning session</Text>
        <Text style={styles.panelDescription}>
          Shape your feed around what you need right now.
        </Text>

        <Text style={styles.preferenceLabel}>How are you feeling?</Text>
        <View style={styles.chipContainer}>
          {MOODS.map(item => (
            <Chip
              key={item.label}
              label={item.label}
              selected={mood === item.label}
              onPress={() => setMood(item.label)}
            />
          ))}
        </View>

        <Text style={styles.preferenceLabel}>How much time do you have?</Text>
        <View style={styles.chipContainer}>
          {TIME_OPTIONS.map(item => (
            <Chip
              key={item.label}
              label={item.label}
              selected={availableTime === item.minutes}
              onPress={() => setAvailableTime(item.minutes)}
            />
          ))}
        </View>

        <Text style={styles.preferenceLabel}>What do you want to do?</Text>
        <View style={styles.chipContainer}>
          {GOALS.map(item => (
            <Chip
              key={item.label}
              label={item.label}
              selected={goal === item.label}
              onPress={() => setGoal(item.label)}
            />
          ))}
        </View>
      </View>

      <View style={styles.feedHeading}>
        <View>
          <Text style={styles.sectionTitle}>Recommended for you</Text>
          <Text style={styles.feedSubtitle}>
            Ranked by your selected preferences
          </Text>
        </View>
        <Text style={styles.resultCount}>
          {recommendedVideos.length}
        </Text>
      </View>
    </View>
  ), [
    search,
    category,
    mood,
    availableTime,
    goal,
    recommendedVideos.length,
  ]);

  const headerElement = useMemo(
    () => renderHeader(),
    [renderHeader]
  );

  const renderItem = useCallback(
    ({ item }: { item: Video }) => (
      <VideoCard video={item} onPress={openVideo} />
    ),
    [openVideo]
  );

  const keyExtractor = useCallback(
    (item: Video) => getVideoKey(item),
    []
  );

  if (loading && videos.length === 0) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#FFFFFF" />
        <Text style={styles.loadingText}>Preparing your feed...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      <FlatList
        data={recommendedVideos}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={headerElement}
        numColumns={1}
        contentContainerStyle={styles.feedContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor="#FFFFFF"
          />
        }
        onEndReached={() => {
          if (hasMore && !loadingMore && !loading) {
            loadVideos(false);
          }
        }}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              {error ? 'Feed unavailable' : 'No matching videos'}
            </Text>
            <Text style={styles.emptyDescription}>
              {error || 'Try changing your search or learning preferences.'}
            </Text>

            {!!error && (
              <Pressable style={styles.retryButton} onPress={refresh}>
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            )}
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
  loadingScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.secondary,
    marginTop: 14,
    fontSize: 13,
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
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
    marginBottom: 7,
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
    fontSize: 17,
    fontWeight: '700',
  },
  panelDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
    marginBottom: 13,
  },
  preferenceLabel: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 9,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  feedHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: 18,
    marginBottom: 10,
  },
  feedSubtitle: {
    color: COLORS.secondary,
    fontSize: 11,
    paddingHorizontal: 17,
    marginTop: -5,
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
    marginTop: 8,
    lineHeight: 19,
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
