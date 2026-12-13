
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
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

const VIDEO_API =
  'https://utvl-edge-api.irraakfinance.workers.dev/api/videos?limit=20';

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
  title: string;
  description?: string;
  channel_name?: string;
  creator?: string;
  category?: string;
  thumbnail_url?: string;
  thumbnail?: string;
  source_url?: string;
  video_url?: string;
  url?: string;
  duration?: string | number;
  views?: string | number;
};

type FeedResponse = {
  success: boolean;
  videos: Video[];
};

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('For You');

  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  const webViewRef = useRef<WebView>(null);

  const loadVideos = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      const response = await fetch(VIDEO_API);

      if (!response.ok) {
        throw new Error(`Feed request failed: ${response.status}`);
      }

      const data: FeedResponse = await response.json();

      if (!data.success || !Array.isArray(data.videos)) {
        throw new Error('Invalid video feed response.');
      }

      setVideos(data.videos);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load videos.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  useEffect(() => {
    if (!selectedVideo) return;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setSelectedVideo(null);
        return true;
      }
    );

    return () => subscription.remove();
  }, [selectedVideo]);

  const filteredVideos = useMemo(() => {
    return videos.filter((video) => {
      const title = (video.title || '').toLowerCase();
      const creator = (
        video.channel_name || video.creator || ''
      ).toLowerCase();

      const category = (video.category || '').toLowerCase();
      const query = search.toLowerCase();

      const matchesSearch =
        title.includes(query) || creator.includes(query);

      const selected = activeCategory.toLowerCase();

      const matchesCategory =
        activeCategory === 'For You' ||
        category.includes(selected) ||
        (selected === 'artificial intelligence' &&
          category.includes('ai'));

      return matchesSearch && matchesCategory;
    });
  }, [videos, search, activeCategory]);

  const getVideoId = (video: Video) => {
    if (video.video_id) return video.video_id;

    if (video.id) return video.id;

    const url = video.source_url || video.video_url || video.url;

    if (!url) return null;

    const match = url.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/
    );

    return match?.[1] ?? null;
  };

  const renderVideo = (video: Video, index: number) => {
    const thumbnail =
      video.thumbnail_url || video.thumbnail;

    const creator =
      video.channel_name || video.creator || 'UT-VL Creator';

    const id =
      video.video_id || video.id || String(index);

    return (
      <Pressable
        key={id}
        style={styles.videoCard}
        onPress={() => {
          const videoId = getVideoId(video);

          if (!videoId) {
            setError('This video does not have a valid YouTube video ID.');
            return;
          }

          setError(null);
          setSelectedVideo(video);
        }}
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
            <Text style={styles.playSymbol}>▶</Text>
          </View>

          {video.duration != null && (
            <View style={styles.duration}>
              <Text style={styles.durationText}>
                {video.duration}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.videoInformation}>
          <View style={styles.videoText}>
            <Text style={styles.videoTitle} numberOfLines={2}>
              {video.title}
            </Text>

            <Text style={styles.creator} numberOfLines={1}>
              {creator}
              {video.views ? ` · ${video.views}` : ''}
            </Text>
          </View>

          <Text style={styles.moreText}>▶</Text>
        </View>
      </Pressable>
    );
  };

  const selectedVideoId = selectedVideo
    ? getVideoId(selectedVideo)
    : null;

  const playerHTML = selectedVideoId
    ? `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
          <style>
            * { margin: 0; padding: 0; }
            html, body {
              width: 100%;
              height: 100%;
              background: #000;
              overflow: hidden;
            }
            #player {
              width: 100%;
              height: 100%;
            }
          </style>
        </head>
        <body>
          <div id="player"></div>
          <script>
            var tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            document.head.appendChild(tag);

            var player;

            function onYouTubeIframeAPIReady() {
              player = new YT.Player('player', {
                width: '100%',
                height: '100%',
                videoId: '${selectedVideoId}',
                playerVars: {
                  playsinline: 1,
                  autoplay: 1,
                  controls: 1,
                  rel: 0,
                  enablejsapi: 1,
                  origin: 'https://utvl.app'
                }
              });
            }
          </script>
        </body>
      </html>
    `
    : '';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {selectedVideo ? (
        <View style={styles.playerScreen}>
          <View style={styles.playerHeader}>
            <Pressable
              onPress={() => setSelectedVideo(null)}
              style={styles.backButton}
            >
              <Text style={styles.backText}>‹  Back</Text>
            </Pressable>

            <Text style={styles.playerBrand}>UT·VL</Text>
          </View>

          <View style={styles.playerContainer}>
            {selectedVideoId ? (
              <WebView
                ref={webViewRef}
                source={{ html: playerHTML }}
                style={styles.webView}
                javaScriptEnabled
                domStorageEnabled
                allowsInlineMediaPlayback
                mediaPlaybackRequiresUserAction={false}
                allowsFullscreenVideo
                originWhitelist={['*']}
                setSupportMultipleWindows={false}
              />
            ) : (
              <Text style={styles.playerError}>
                Unable to identify this video.
              </Text>
            )}
          </View>

          <View style={styles.playerDetails}>
            <Text style={styles.playerTitle}>
              {selectedVideo.title}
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
      ) : (
        <>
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

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryContainer}
            >
              {CATEGORIES.map((category) => {
                const active = activeCategory === category;

                return (
                  <Pressable
                    key={category}
                    onPress={() => setActiveCategory(category)}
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
                      {category}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.feed}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => loadVideos(true)}
                tintColor="#FFFFFF"
              />
            }
          >
            <View style={styles.feedHeading}>
              <Text style={styles.sectionTitle}>
                {search.length > 0 ? 'Search Results' : 'Discover'}
              </Text>

              <Text style={styles.sectionSubtitle}>
                Knowledge worth your time.
              </Text>
            </View>

            {loading ? (
              <View style={styles.stateContainer}>
                <ActivityIndicator size="large" color="#FFFFFF" />
                <Text style={styles.stateText}>
                  Loading your knowledge feed...
                </Text>
              </View>
            ) : error && videos.length === 0 ? (
              <View style={styles.stateContainer}>
                <Text style={styles.emptyTitle}>
                  Unable to load videos
                </Text>
                <Text style={styles.emptySubtitle}>{error}</Text>

                <Pressable
                  style={styles.retryButton}
                  onPress={() => loadVideos()}
                >
                  <Text style={styles.retryText}>Try again</Text>
                </Pressable>
              </View>
            ) : filteredVideos.length > 0 ? (
              filteredVideos.map(renderVideo)
            ) : (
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
            )}

            {error && videos.length > 0 && (
              <Text style={styles.errorText}>{error}</Text>
            )}

            <View style={styles.endOfFeed}>
              <View style={styles.endLine} />
              <Text style={styles.endText}>UT·VL</Text>
              <View style={styles.endLine} />
            </View>
          </ScrollView>
        </>
      )}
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
  playSymbol: {
    color: '#FFFFFF',
    fontSize: 27,
    textShadowColor: '#000000',
    textShadowRadius: 8,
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
    fontSize: 15,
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
  playerError: {
    color: '#FFFFFF',
    padding: 20,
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
