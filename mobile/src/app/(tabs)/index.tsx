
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
  useWindowDimensions,
} from 'react-native';

import { router } from 'expo-router';

const COLORS = {
  background: '#000000',
  surface: '#101010',
  text: '#FFFFFF',
  secondary: '#A1A1A1',
  muted: '#666666',
  border: '#252525',
};

const API_BASE =
  'https://utvl-edge-api.irraakfinance.workers.dev/api/videos';

const PAGE_SIZE = 20;

const CATEGORY_TERMS: Record<string, string[]> = {
  'For You': [],

  'Artificial Intelligence': [
    'artificial intelligence', 'machine learning',
    'deep learning', 'neural network',
    'generative ai', 'large language model',
    'computer vision', 'natural language processing',
    'reinforcement learning', 'robotics',
    'ai', 'ml',
  ],

  Science: [
    'science', 'biology', 'chemistry',
    'astronomy', 'neuroscience', 'scientific',
    'microbiology', 'genetics', 'biotechnology',
  ],

  Technology: [
    'technology', 'computer', 'programming',
    'software', 'hardware', 'cybersecurity',
    'electronics', 'robotics', 'innovation',
  ],

  'Computer Science': [
    'computer science', 'algorithms',
    'data structures', 'database',
    'operating systems', 'computer architecture',
    'compiler', 'distributed systems',
  ],

  Business: [
    'business', 'entrepreneurship',
    'startup', 'management',
    'marketing', 'leadership',
    'business strategy', 'economics',
  ],

  Finance: [
    'finance', 'financial', 'stock market',
    'investing', 'investment', 'money',
    'banking', 'accounting', 'personal finance',
    'financial literacy',
  ],

  Mathematics: [
    'mathematics', 'mathematical',
    'algebra', 'calculus', 'geometry',
    'statistics', 'probability',
    'linear algebra', 'number theory',
    'discrete mathematics',
  ],

  Physics: [
    'physics', 'quantum', 'mechanics',
    'cosmology', 'relativity',
    'astrophysics', 'thermodynamics',
    'electromagnetism', 'particle physics',
  ],

  Engineering: [
    'engineering', 'mechanical engineering',
    'electrical engineering', 'civil engineering',
    'aerospace engineering', 'chemical engineering',
    'structural engineering',
  ],

  History: [
    'history', 'ancient history',
    'world history', 'civilization',
    'historical', 'archaeology',
  ],

  Geography: [
    'geography', 'geopolitics',
    'earth science', 'cartography',
    'climate', 'geology',
  ],

  Psychology: [
    'psychology', 'cognitive science',
    'behavioral science', 'human behavior',
    'neuroscience', 'memory', 'learning science',
  ],

  Philosophy: [
    'philosophy', 'ethics',
    'epistemology', 'logic',
    'metaphysics', 'critical thinking',
  ],

  Education: [
    'education', 'learning',
    'teaching', 'study techniques',
    'study skills', 'pedagogy',
  ],

  Environment: [
    'environment', 'ecology',
    'sustainability', 'climate change',
    'renewable energy', 'biodiversity',
  ],

  'Health & Medicine': [
    'medicine', 'medical science',
    'human anatomy', 'physiology',
    'public health', 'health science',
    'epidemiology',
  ],

  'Design & Creativity': [
    'design', 'graphic design',
    'product design', 'architecture',
    'creative thinking', 'typography',
    'user experience', 'ui design',
  ],

  'Law & Society': [
    'law', 'legal system',
    'constitutional law', 'sociology',
    'political science', 'civics',
    'social science',
  ],

  Literature: [
    'literature', 'poetry',
    'fiction', 'novel',
    'storytelling', 'writing',
    'linguistics',
  ],

  Language: [
    'language', 'linguistics',
    'grammar', 'phonetics',
    'communication', 'language learning',
  ],

  'Space & Astronomy': [
    'astronomy', 'space exploration',
    'planetary science', 'black hole',
    'solar system', 'space science',
    'exoplanet',
  ],

  'Data Science': [
    'data science', 'data analysis',
    'data visualization', 'big data',
    'data mining', 'predictive analytics',
  ],

  'Quantum Computing': [
    'quantum computing', 'quantum computer',
    'qubit', 'quantum algorithm',
    'quantum information',
  ],

  'Energy & Materials': [
    'energy science', 'battery technology',
    'nanotechnology', 'materials science',
    'semiconductor', 'nuclear energy',
  ],

  'Personal Development': [
    'personal development', 'productivity',
    'time management', 'decision making',
    'problem solving', 'communication skills',
  ],
};

const CATEGORIES = Object.keys(CATEGORY_TERMS);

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

function normalize(value: unknown): string {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function containsTerm(text: string, term: string): boolean {
  const normalizedText = ` ${normalize(text)} `;
  const normalizedTerm = ` ${normalize(term)} `;

  return normalizedText.includes(normalizedTerm);
}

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

function getStableVideoKey(video: Video): string {
  const youtubeId = getVideoId(video);

  if (youtubeId) return `youtube-${youtubeId}`;

  const directId = video.video_id || video.id;

  if (directId) return `id-${directId}`;

  const sourceUrl =
    video.source_url || video.video_url || video.url;

  if (sourceUrl) return `url-${sourceUrl}`;

  return [
    video.title || 'untitled',
    video.channel_name || video.creator || 'unknown',
  ].join('-');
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

  return video.duration != null ? String(video.duration) : '';
}

function getSearchableText(video: Video): string {
  return [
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
    .join(' ');
}

function matchesCategory(video: Video, selected: string): boolean {
  if (selected === 'For You') return true;

  const terms = CATEGORY_TERMS[selected] || [selected];

  const searchable = getSearchableText(video);

  return terms.some(term => containsTerm(searchable, term));
}

export default function HomeScreen() {
  const { width: screenWidth } = useWindowDimensions();

  const numColumns =
    screenWidth >= 1100 ? 3 :
    screenWidth >= 700 ? 2 :
    1;

  const horizontalPadding = numColumns === 1 ? 0 : 20;
  const columnGap = 16;

  const cardWidth =
    numColumns === 1
      ? screenWidth
      : (
          screenWidth -
          horizontalPadding * 2 -
          columnGap * (numColumns - 1)
        ) / numColumns;

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('For You');

  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);
  const nextOffsetRef = useRef(0);
  const videosRef = useRef<Video[]>([]);

  const loadVideos = useCallback(async (reset = false) => {
    if (loadingRef.current) return;
    if (!reset && !hasMoreRef.current) return;

    loadingRef.current = true;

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

      const combined = reset
        ? incoming
        : [...videosRef.current, ...incoming];

      const uniqueVideos = Array.from(
        new Map(
          combined.map(video => [
            getStableVideoKey(video),
            video,
          ])
        ).values()
      );

      videosRef.current = uniqueVideos;
      setVideos(uniqueVideos);

      const more =
        data.pagination?.hasMore ??
        incoming.length === PAGE_SIZE;

      hasMoreRef.current = more;
      setHasMore(more);

      nextOffsetRef.current =
        data.pagination?.nextOffset ??
        offset + incoming.length;

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load videos.'
      );
    } finally {
      loadingRef.current = false;
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadVideos(true);
  }, [loadVideos]);

  const filteredVideos = useMemo(() => {
    const query = normalize(search);

    return videos.filter(video => {
      const searchable = normalize(getSearchableText(video));

      const matchesSearch =
        !query || searchable.includes(query);

      return (
        matchesSearch &&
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
      },
    });
  }, []);

  const renderVideo = useCallback(
    ({ item }: { item: Video; index: number }) => {
      const videoId = getVideoId(item);

      const thumbnail =
        item.thumbnail_url ||
        item.thumbnail ||
        (videoId
          ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
          : null);

      const creator =
        item.channel_name ||
        item.creator ||
        'UT-VL Creator';

      const duration = formatDuration(item);

      return (
        <Pressable
          style={[
            styles.videoCard,
            {
              width: cardWidth,
              marginBottom: numColumns === 1 ? 25 : 28,
            },
          ]}
          onPress={() => openVideo(item)}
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
                <Text style={styles.fallbackText}>UT·VL</Text>
              </View>
            )}

            <View style={styles.playOverlay}>
              <View style={styles.playButton}>
                <Text style={styles.playSymbol}>▶</Text>
              </View>
            </View>

            {!!duration && (
              <View style={styles.duration}>
                <Text style={styles.durationText}>{duration}</Text>
              </View>
            )}
          </View>

          <View style={styles.videoInformation}>
            <View style={styles.videoText}>
              <Text style={styles.videoTitle} numberOfLines={2}>
                {item.title || 'Untitled video'}
              </Text>

              <Text style={styles.creator} numberOfLines={1}>
                {creator}
                {item.category ? ` · ${item.category}` : ''}
              </Text>
            </View>
          </View>
        </Pressable>
      );
    },
    [openVideo, cardWidth, numColumns]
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
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Discover something valuable..."
          placeholderTextColor="#777777"
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          underlineColorAndroid="transparent"
        />

        {search.length > 0 && (
          <Pressable
            onPress={() => setSearch('')}
            hitSlop={10}
          >
            <Text style={styles.clearSearch}>✕</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={item => item}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        contentContainerStyle={styles.categoryContainer}
        renderItem={({ item }) => {
          const active = activeCategory === item;

          return (
            <Pressable
              onPress={() => setActiveCategory(item)}
              style={[
                styles.category,
                active && styles.activeCategory,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  active && styles.activeCategoryText,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          );
        }}
      />

      <View style={styles.feedHeading}>
        <Text style={styles.sectionTitle}>
          {search.length > 0 ? 'Search Results' : 'Discover'}
        </Text>

        <Text style={styles.sectionSubtitle}>
          Knowledge worth your time.
        </Text>
      </View>
    </View>
  ), [search, activeCategory]);

  const header = useMemo(
    () => renderHeader(),
    [renderHeader]
  );

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color="#FFFFFF" />
          <Text style={styles.stateText}>
            Loading your knowledge feed...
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
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>
          {videos.length === 0
            ? 'No videos available'
            : 'No videos found'}
        </Text>

        <Text style={styles.emptySubtitle}>
          {videos.length === 0
            ? 'Approved videos will appear here when available.'
            : 'Try another search or category.'}
        </Text>

        {hasMore && videos.length > 0 && (
          <Pressable
            style={styles.retryButton}
            onPress={() => loadVideos(false)}
          >
            <Text style={styles.retryText}>
              Load more videos
            </Text>
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" animated={false} />

      <FlatList
        key={`feed-${numColumns}`}
        data={filteredVideos}
        numColumns={numColumns}
        keyExtractor={item => getStableVideoKey(item)}
        renderItem={renderVideo}
        ListHeaderComponent={header}
        ListEmptyComponent={renderEmpty}
        columnWrapperStyle={
          numColumns > 1
            ? {
                paddingHorizontal: horizontalPadding,
                justifyContent: 'space-between',
                columnGap,
              }
            : undefined
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feed}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="none"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadVideos(true)}
            tintColor="#FFFFFF"
          />
        }
        onEndReached={() => {
          if (hasMoreRef.current) {
            loadVideos(false);
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          <View>
            {loadingMore && (
              <ActivityIndicator
                color="#FFFFFF"
                style={styles.loadingMore}
              />
            )}

            {error && videos.length > 0 && (
              <Text style={styles.errorText}>{error}</Text>
            )}

            {!hasMore && videos.length > 0 && (
              <View style={styles.endOfFeed}>
                <View style={styles.endLine} />
                <Text style={styles.endText}>UT·VL</Text>
                <View style={styles.endLine} />
              </View>
            )}
          </View>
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

  header: {
    backgroundColor: COLORS.background,
  },

  topBar: {
    height: 65,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  logo: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -1,
  },

  tagline: {
    color: COLORS.muted,
    fontSize: 8,
    letterSpacing: 1.1,
    marginTop: 2,
  },

  searchContainer: {
    height: 47,
    marginHorizontal: 16,
    marginTop: 5,
    marginBottom: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
  },

  searchIcon: {
    color: COLORS.text,
    fontSize: 25,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    height: '100%',
    paddingVertical: 0,
  },

  clearSearch: {
    color: COLORS.secondary,
    fontSize: 17,
    padding: 5,
  },

  categoryContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },

  category: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  activeCategory: {
    backgroundColor: COLORS.text,
    borderColor: COLORS.text,
  },

  categoryText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '500',
  },

  activeCategoryText: {
    color: COLORS.background,
    fontWeight: '700',
  },

  feed: {
    paddingBottom: 30,
    flexGrow: 1,
  },

  feedHeading: {
    paddingHorizontal: 17,
    paddingTop: 13,
    paddingBottom: 16,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: '800',
  },

  sectionSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },

  videoCard: {
    overflow: 'hidden',
  },

  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.surface,
    position: 'relative',
    borderRadius: 9,
    overflow: 'hidden',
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

  fallbackText: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '900',
  },

  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  playButton: {
    width: 54,
    height: 38,
    backgroundColor: 'rgba(0,0,0,0.72)',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  playSymbol: {
    color: '#FFFFFF',
    fontSize: 19,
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
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },

  videoInformation: {
    paddingHorizontal: 4,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  videoText: {
    flex: 1,
  },

  videoTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },

  creator: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 7,
  },

  stateContainer: {
    paddingVertical: 75,
    paddingHorizontal: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stateText: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 15,
  },

  retryButton: {
    marginTop: 20,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 8,
  },

  retryText: {
    color: '#000000',
    fontWeight: '700',
    fontSize: 12,
  },

  errorText: {
    color: '#FF7777',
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
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
  },

  emptySubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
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
    backgroundColor: COLORS.border,
    flex: 1,
  },

  endText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
});
