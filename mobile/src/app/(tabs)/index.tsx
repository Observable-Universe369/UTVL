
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

const C = {
  background: '#000000',
  surface: '#101010',
  elevated: '#181818',
  border: '#252525',
  white: '#FFFFFF',
  secondary: '#A1A1A1',
  muted: '#666666',
  error: '#FF7777',
};

const API_BASE =
  'https://utvl-edge-api.irraakfinance.workers.dev/api/videos';

const PAGE_SIZE = 20;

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

type Video = {
  video_id?: string;
  id?: string;
  source?: string;
  source_url?: string;
  video_url?: string;
  url?: string;
  title?: string;
  description?: string;
  channel_name?: string;
  creator?: string;
  category?: string;
  topics?: string[] | string;
  language?: string;
  thumbnail_url?: string;
  thumbnail?: string;
  duration_seconds?: number;
  duration?: string | number;
  views?: string | number;
  approved?: boolean;
  featured?: boolean;
  usefulness_score?: number;
  quality_score?: number;
  relevance_score?: number;
};

type FeedResponse = {
  success: boolean;
  count: number;
  videos: Video[];
  pagination?: {
    limit: number;
    offset: number;
    hasMore: boolean;
    nextOffset: number | null;
  };
};

function getVideoId(video: Video): string | null {
  const directId = video.video_id || video.id;

  if (directId && /^[a-zA-Z0-9_-]{11}$/.test(directId)) {
    return directId;
  }

  const sourceUrl =
    video.source_url || video.video_url || video.url;

  if (!sourceUrl) return null;

  const patterns = [
    /(?:youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = sourceUrl.match(pattern);
    if (match?.[1]) return match[1];
  }

  return null;
}

function getThumbnail(video: Video): string {
  const thumbnail =
    video.thumbnail_url ||
    video.thumbnail;

  if (
    typeof thumbnail === 'string' &&
    thumbnail.startsWith('https://')
  ) {
    return thumbnail;
  }

  const videoId = getVideoId(video);

  return videoId
    ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
    : '';
}

function getVideoKey(video: Video, index: number): string {
  const id = getVideoId(video);

  if (id) return `youtube:${id}`;

  const fallback =
    video.source_url ||
    video.video_url ||
    video.url ||
    `${video.title || 'untitled'}:${video.channel_name || ''}`;

  return `other:${fallback || index}`;
}

function formatDuration(video: Video): string {
  const seconds = Number(video.duration_seconds);

  if (Number.isFinite(seconds) && seconds > 0) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, '0')}:${String(
        remainingSeconds
      ).padStart(2, '0')}`;
    }

    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
  }

  return video.duration != null
    ? String(video.duration)
    : '';
}

function matchesCategory(video: Video, selected: string): boolean {
  if (selected === 'For You') return true;

  const category = (video.category || '').toLowerCase();
  const title = (video.title || '').toLowerCase();
  const description = (video.description || '').toLowerCase();

  const topics = Array.isArray(video.topics)
    ? video.topics.join(' ').toLowerCase()
    : String(video.topics || '').toLowerCase();

  const searchable = `${category} ${topics} ${title} ${description}`;

  const terms: Record<string, string[]> = {
    'Artificial Intelligence': [
      'artificial intelligence',
      'machine learning',
      'deep learning',
      'neural network',
      'generative ai',
      'ai',
      'ml',
    ],
    Science: [
      'science',
      'biology',
      'chemistry',
      'astronomy',
      'scientific',
    ],
    Technology: [
      'technology',
      'computer',
      'programming',
      'software',
      'engineering',
      'robotics',
    ],
    Business: [
      'business',
      'entrepreneurship',
      'startup',
      'management',
      'economics',
    ],
    Finance: [
      'finance',
      'financial',
      'stock market',
      'investing',
      'investment',
      'money',
    ],
    Mathematics: [
      'mathematics',
      'mathematical',
      'math',
      'algebra',
      'calculus',
      'geometry',
    ],
    Physics: [
      'physics',
      'quantum',
      'mechanics',
      'cosmology',
      'relativity',
      'astrophysics',
    ],
  };

  return (terms[selected] || [selected.toLowerCase()]).some(term => {
    if (['ai', 'ml', 'math'].includes(term)) {
      return (
        category === term ||
        topics.split(/[\s,]+/).includes(term) ||
        title.split(/[\s,]+/).includes(term)
      );
    }

    return searchable.includes(term);
  });
}

const CategoryBar = memo(function CategoryBar({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <FlatList
      horizontal
      data={CATEGORIES}
      keyExtractor={item => item}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.categoryList}
      renderItem={({ item }) => {
        const active = selected === item;

        return (
          <Pressable
            onPress={() => onSelect(item)}
            style={[
              styles.category,
              active && styles.categoryActive,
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
  );
});

const VideoCard = memo(function VideoCard({
  video,
  onPress,
}: {
  video: Video;
  onPress: (video: Video) => void;
}) {
  const videoId = getVideoId(video);
  const thumbnail = getThumbnail(video);

  const creator =
    video.channel_name ||
    video.creator ||
    'UT-VL Creator';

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
          <View style={styles.thumbnailFallback}>
            <Text style={styles.fallbackLogo}>UT·VL</Text>
          </View>
        )}

        <View style={styles.thumbnailShade} />

        <View style={styles.playOverlay}>
          <View style={styles.playButton}>
            <Text style={styles.playSymbol}>▶</Text>
          </View>
        </View>

        {duration ? (
          <View style={styles.duration}>
            <Text style={styles.durationText}>{duration}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.videoInformation}>
        <View style={styles.creatorAvatar}>
          <Text style={styles.creatorInitial}>
            {creator.trim().charAt(0).toUpperCase() || 'U'}
          </Text>
        </View>

        <View style={styles.videoText}>
          <Text style={styles.videoTitle} numberOfLines={2}>
            {video.title || 'Untitled video'}
          </Text>

          <Text style={styles.creator} numberOfLines={1}>
            {creator}
            {video.category ? ` · ${video.category}` : ''}
          </Text>
        </View>

        <Text style={styles.moreText}>⋮</Text>
      </View>
    </Pressable>
  );
});

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('For You');

  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videosRef = useRef<Video[]>([]);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);
  const nextOffsetRef = useRef(0);
  const requestIdRef = useRef(0);

  const loadVideos = useCallback(async (reset = false) => {
    if (loadingRef.current) return;
    if (!reset && !hasMoreRef.current) return;

    loadingRef.current = true;

    const requestId = ++requestIdRef.current;

    if (reset) {
      setRefreshing(videosRef.current.length > 0);
      setLoading(videosRef.current.length === 0);
    } else {
      setLoadingMore(true);
    }

    setError(null);

    const offset = reset ? 0 : nextOffsetRef.current;

    try {
      const response = await fetch(
        `${API_BASE}?limit=${PAGE_SIZE}&offset=${offset}`
      );

      if (!response.ok) {
        throw new Error(`Feed request failed: ${response.status}`);
      }

      const data: FeedResponse = await response.json();

      if (!data.success || !Array.isArray(data.videos)) {
        throw new Error('Invalid video feed response.');
      }

      const incoming = data.videos.filter(
        video => video && typeof video.title === 'string'
      );

      if (requestId !== requestIdRef.current) return;

      const combined = reset
        ? incoming
        : [...videosRef.current, ...incoming];

      const uniqueMap = new Map<string, Video>();

      combined.forEach((video, index) => {
        const key = getVideoKey(video, index);

        if (!uniqueMap.has(key)) {
          uniqueMap.set(key, video);
        }
      });

      const uniqueVideos = Array.from(uniqueMap.values());

      videosRef.current = uniqueVideos;
      setVideos(uniqueVideos);

      hasMoreRef.current =
        data.pagination?.hasMore ??
        incoming.length === PAGE_SIZE;

      nextOffsetRef.current =
        data.pagination?.nextOffset ??
        offset + incoming.length;

    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load videos.'
        );
      }
    } finally {
      if (requestId === requestIdRef.current) {
        loadingRef.current = false;
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    loadVideos(true);
  }, [loadVideos]);

  const filteredVideos = useMemo(() => {
    const query = search.trim().toLowerCase();

    return videos.filter(video => {
      const searchable = [
        video.title,
        video.description,
        video.channel_name,
        video.creator,
        video.category,
        video.language,
        Array.isArray(video.topics)
          ? video.topics.join(' ')
          : video.topics,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return (
        (!query || searchable.includes(query)) &&
        matchesCategory(video, activeCategory)
      );
    });
  }, [videos, search, activeCategory]);

  const openVideo = useCallback((video: Video) => {
    const id = getVideoId(video);

    if (!id) {
      setError('This video does not have a valid YouTube video ID.');
      return;
    }

    if (
      video.source &&
      video.source.toLowerCase() !== 'youtube'
    ) {
      setError('This video source is not supported by the YouTube player.');
      return;
    }

    router.push({
      pathname: '/video',
      params: {
        id,
        title: video.title || 'Untitled video',
        channel: video.channel_name || video.creator || 'UT-VL Creator',
        description: video.description || '',
        thumbnail: getThumbnail(video),
      },
    });
  }, []);

  const renderVideo = useCallback(
    ({ item }: { item: Video; index: number }) => (
      <VideoCard video={item} onPress={openVideo} />
    ),
    [openVideo]
  );

  const renderHeader = useCallback(() => (
    <View style={styles.header}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.logo}>UT·VL</Text>
          <Text style={styles.tagline}>
            USE OF TIME FOR VALUE OF LIFE
          </Text>
        </View>

        <View style={styles.headerMark}>
          <Text style={styles.headerMarkText}>∞</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search knowledge, ideas, topics..."
          placeholderTextColor={C.muted}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
        />

        {search.length > 0 ? (
          <Pressable onPress={() => setSearch('')}>
            <Text style={styles.clearSearch}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      <CategoryBar
        selected={activeCategory}
        onSelect={setActiveCategory}
      />

      <View style={styles.feedHeading}>
        <View>
          <Text style={styles.sectionEyebrow}>
            YOUR KNOWLEDGE SPACE
          </Text>

          <Text style={styles.sectionTitle}>
            {search ? 'Search results' : activeCategory}
          </Text>

          <Text style={styles.sectionSubtitle}>
            Discover knowledge. Explore ideas.
          </Text>
        </View>

        <Text style={styles.resultCount}>
          {filteredVideos.length}
        </Text>
      </View>
    </View>
  ), [search, activeCategory, filteredVideos.length]);

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color={C.white} />
          <Text style={styles.stateText}>
            Preparing your knowledge feed...
          </Text>
        </View>
      );
    }

    if (error && videos.length === 0) {
      return (
        <View style={styles.stateContainer}>
          <Text style={styles.emptyTitle}>
            Unable to load videos
          </Text>

          <Text style={styles.emptySubtitle}>{error}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => loadVideos(true)}
          >
            <Text style={styles.retryText}>TRY AGAIN</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>
          {videos.length === 0
            ? 'Nothing here yet'
            : 'No matching videos'}
        </Text>

        <Text style={styles.emptySubtitle}>
          {videos.length === 0
            ? 'Approved content will appear here.'
            : 'Try another search or explore a different category.'}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <FlatList
        data={filteredVideos}
        keyExtractor={(item, index) => getVideoKey(item, index)}
        renderItem={renderVideo}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feed}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadVideos(true)}
            tintColor={C.white}
          />
        }
        onEndReached={() => {
          if (!search && activeCategory === 'For You') {
            loadVideos(false);
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          <View>
            {loadingMore ? (
              <ActivityIndicator
                color={C.white}
                style={styles.loadingMore}
              />
            ) : null}

            {error && videos.length > 0 ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : null}

            <View style={styles.endOfFeed}>
              <View style={styles.endLine} />
              <Text style={styles.endText}>UT·VL</Text>
              <View style={styles.endLine} />
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  header: {
    backgroundColor: C.background,
  },
  topBar: {
    height: 61,
    paddingHorizontal: 19,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    color: C.white,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -1.3,
  },
  tagline: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  headerMark: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMarkText: {
    color: C.white,
    fontSize: 21,
  },
  searchContainer: {
    height: 46,
    marginHorizontal: 16,
    marginTop: 7,
    marginBottom: 15,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
  },
  searchIcon: {
    color: C.white,
    fontSize: 23,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: C.white,
    fontSize: 13,
    height: '100%',
  },
  clearSearch: {
    color: C.secondary,
    fontSize: 16,
    padding: 5,
  },
  categoryList: {
    paddingHorizontal: 16,
    paddingBottom: 17,
    gap: 8,
  },
  category: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 7,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  categoryActive: {
    backgroundColor: C.white,
    borderColor: C.white,
  },
  categoryText: {
    color: C.secondary,
    fontSize: 11,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: C.background,
    fontWeight: '800',
  },
  feed: {
    paddingBottom: 30,
    flexGrow: 1,
  },
  feedHeading: {
    paddingHorizontal: 18,
    paddingTop: 9,
    paddingBottom: 19,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionEyebrow: {
    color: C.muted,
    fontSize: 9,
    letterSpacing: 1.7,
    fontWeight: '700',
  },
  sectionTitle: {
    color: C.white,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 7,
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    color: C.secondary,
    fontSize: 11,
    marginTop: 5,
  },
  resultCount: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  videoCard: {
    marginBottom: 25,
  },
  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: C.surface,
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
  fallbackLogo: {
    color: C.white,
    fontSize: 23,
    fontWeight: '900',
  },
  thumbnailShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  playOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 48,
    height: 37,
    backgroundColor: 'rgba(0,0,0,0.75)',
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playSymbol: {
    color: C.white,
    fontSize: 16,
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
    color: C.white,
    fontSize: 10,
    fontWeight: '700',
  },
  videoInformation: {
    paddingHorizontal: 15,
    paddingTop: 13,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  creatorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.elevated,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  creatorInitial: {
    color: C.white,
    fontSize: 14,
    fontWeight: '800',
  },
  videoText: {
    flex: 1,
  },
  videoTitle: {
    color: C.white,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 21,
  },
  creator: {
    color: C.secondary,
    fontSize: 10,
    marginTop: 6,
  },
  moreText: {
    color: C.secondary,
    fontSize: 20,
    paddingHorizontal: 7,
  },
  stateContainer: {
    paddingVertical: 75,
    paddingHorizontal: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateText: {
    color: C.secondary,
    fontSize: 12,
    marginTop: 15,
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: C.white,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 7,
  },
  retryText: {
    color: C.background,
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 1,
  },
  errorText: {
    color: C.error,
    fontSize: 11,
    textAlign: 'center',
    padding: 12,
  },
  emptyState: {
    paddingVertical: 80,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    color: C.white,
    fontSize: 17,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: C.secondary,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 19,
  },
  loadingMore: {
    paddingVertical: 20,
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
    backgroundColor: C.border,
    flex: 1,
  },
  endText: {
    color: C.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
});
