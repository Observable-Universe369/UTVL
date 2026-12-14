
import React, {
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
  BackHandler,
} from 'react-native';

import { WebView } from 'react-native-webview';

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

  if (video.duration != null) {
    return String(video.duration);
  }

  return '';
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

  const categoryTerms: Record<string, string[]> = {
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

  const terms = categoryTerms[selected] || [selected.toLowerCase()];

  return terms.some(term => {
    if (term === 'ai' || term === 'ml' || term === 'math') {
      return (
        category === term ||
        topics.split(/[\s,]+/).includes(term) ||
        title.split(/[\s,]+/).includes(term)
      );
    }

    return searchable.includes(term);
  });
}

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('For You');

  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [playerError, setPlayerError] = useState<string | null>(null);

  const videosRef = useRef<Video[]>([]);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);
  const nextOffsetRef = useRef(0);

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

      // Prevent duplicate videos between pages.
      const uniqueVideos = Array.from(
        new Map(
          combined.map((video, index) => [
            getVideoId(video) || `unknown-${index}`,
            video,
          ])
        ).values()
      );

      videosRef.current = uniqueVideos;
      setVideos(uniqueVideos);

      const hasMore =
        data.pagination?.hasMore ??
        incoming.length === PAGE_SIZE;

      hasMoreRef.current = hasMore;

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

  useEffect(() => {
    if (!selectedVideo) return;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setSelectedVideo(null);
        setPlayerError(null);
        return true;
      }
    );

    return () => subscription.remove();
  }, [selectedVideo]);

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

      const matchesSearch =
        !query || searchable.includes(query);

      const matchesSelectedCategory = matchesCategory(
        video,
        activeCategory
      );

      return matchesSearch && matchesSelectedCategory;
    });
  }, [videos, search, activeCategory]);

  const openVideo = (video: Video) => {
    const id = getVideoId(video);

    if (!id) {
      setError(
        'This video does not have a valid YouTube video ID.'
      );
      return;
    }

    if (video.source && video.source.toLowerCase() !== 'youtube') {
      setError('This video source is not yet supported by the player.');
      return;
    }

    setPlayerError(null);
    setSelectedVideo(video);
  };

  const renderVideo = useCallback(
    ({ item, index }: { item: Video; index: number }) => {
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
          style={styles.videoCard}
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

            {duration.length > 0 && (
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

            <Text style={styles.moreText}>⋮</Text>
          </View>
        </Pressable>
      );
    },
    []
  );

  const selectedVideoId = selectedVideo
    ? getVideoId(selectedVideo)
    : null;

  const playerUrl = selectedVideoId
    ? `https://www.youtube-nocookie.com/embed/${selectedVideoId}?autoplay=1&playsinline=1&controls=1&rel=0`
    : null;

  const renderHeader = () => (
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
        />

        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <Text style={styles.clearSearch}>✕</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={item => item}
        showsHorizontalScrollIndicator={false}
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
      </View>
    );
  };

  if (selectedVideo) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        <View style={styles.playerScreen}>
          <View style={styles.playerHeader}>
            <Pressable
              onPress={() => {
                setSelectedVideo(null);
                setPlayerError(null);
              }}
              style={styles.backButton}
            >
              <Text style={styles.backText}>‹  Back</Text>
            </Pressable>

            <Text style={styles.playerBrand}>UT·VL</Text>
          </View>

          <View style={styles.playerContainer}>
            {playerUrl ? (
              <WebView
                key={selectedVideoId}
                source={{ uri: playerUrl }}
                style={styles.webView}
                javaScriptEnabled
                domStorageEnabled
                allowsInlineMediaPlayback
                mediaPlaybackRequiresUserAction={false}
                allowsFullscreenVideo
                thirdPartyCookiesEnabled
                sharedCookiesEnabled
                originWhitelist={['https://*']}
                setSupportMultipleWindows={false}
                onError={() => {
                  setPlayerError(
                    'Unable to load the video player. Check your internet connection.'
                  );
                }}
                onHttpError={event => {
                  if (event.nativeEvent.statusCode >= 400) {
                    setPlayerError(
                      'The video player returned an error. This video may not allow embedding.'
                    );
                  }
                }}
              />
            ) : (
              <Text style={styles.playerError}>
                Unable to identify this video.
              </Text>
            )}
          </View>

          {playerError && (
            <View style={styles.playerErrorContainer}>
              <Text style={styles.playerError}>
                {playerError}
              </Text>

              <Text style={styles.playerErrorHint}>
                Some YouTube videos do not permit playback inside external applications.
              </Text>
            </View>
          )}

          <View style={styles.playerDetails}>
            <Text style={styles.playerTitle}>
              {selectedVideo.title || 'Untitled video'}
            </Text>

            <Text style={styles.playerCreator}>
              {selectedVideo.channel_name ||
                selectedVideo.creator ||
                'UT-VL Creator'}
            </Text>

            <Text style={styles.playerDescription}>
              {selectedVideo.description ||
                'Discover knowledge. Explore ideas. Build your future.'}
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <FlatList
        data={filteredVideos}
        keyExtractor={(item, index) =>
          getVideoId(item) || `video-${index}`
        }
        renderItem={renderVideo}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feed}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadVideos(true)}
            tintColor="#FFFFFF"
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
            {loadingMore && (
              <ActivityIndicator
                color="#FFFFFF"
                style={styles.loadingMore}
              />
            )}

            {error && videos.length > 0 && (
              <Text style={styles.errorText}>{error}</Text>
            )}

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
    marginBottom: 25,
  },
  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.surface,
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
    paddingHorizontal: 14,
    paddingTop: 12,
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
  moreText: {
    color: COLORS.text,
    fontSize: 20,
    paddingHorizontal: 8,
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
  playerScreen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  playerHeader: {
    height: 55,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    paddingVertical: 10,
    paddingRight: 15,
  },
  backText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  playerBrand: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 18,
  },
  playerContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000000',
  },
  webView: {
    flex: 1,
    backgroundColor: '#000000',
  },
  playerErrorContainer: {
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  playerError: {
    color: '#FF7777',
    fontSize: 13,
    textAlign: 'center',
  },
  playerErrorHint: {
    color: COLORS.secondary,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 17,
  },
  playerDetails: {
    padding: 18,
  },
  playerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 25,
  },
  playerCreator: {
    color: '#A1A1A1',
    fontSize: 12,
    marginTop: 9,
  },
  playerDescription: {
    color: '#929292',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 15,
  },
});
