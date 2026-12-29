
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
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

const API_URL =
  'https://utvl-edge-api.irraakfinance.workers.dev/api/videos';

const PAGE_SIZE = 30;

const COLORS = {
  background: '#000000',
  surface: '#101010',
  surfaceLight: '#181818',
  border: '#252525',
  white: '#FFFFFF',
  muted: '#A1A1A1',
  subtle: '#666666',
};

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

const LANGUAGES = [
  { label: 'English (India)', code: 'en-IN' },
  { label: 'English (US)', code: 'en-US' },
  { label: 'Hindi', code: 'hi-IN' },
  { label: 'Gujarati', code: 'gu-IN' },
  { label: 'Bengali', code: 'bn-IN' },
  { label: 'Tamil', code: 'ta-IN' },
  { label: 'Telugu', code: 'te-IN' },
  { label: 'Marathi', code: 'mr-IN' },
  { label: 'Kannada', code: 'kn-IN' },
  { label: 'Malayalam', code: 'ml-IN' },
  { label: 'Spanish', code: 'es-ES' },
  { label: 'French', code: 'fr-FR' },
  { label: 'German', code: 'de-DE' },
  { label: 'Arabic', code: 'ar-SA' },
  { label: 'Japanese', code: 'ja-JP' },
  { label: 'Chinese', code: 'zh-CN' },
];

type Video = {
  id?: string | number;
  video_id?: string;
  youtube_id?: string;
  title?: string;
  description?: string;
  channel_name?: string;
  channel?: string;
  thumbnail_url?: string;
  thumbnail?: string;
  video_url?: string;
  source_url?: string;
  url?: string;
  category?: string;
  duration?: string | number;
  [key: string]: unknown;
};

type ApiResponse = {
  success?: boolean;
  videos?: Video[];
  data?: Video[] | { videos?: Video[] };
  items?: Video[];
  count?: number;
  pagination?: {
    nextOffset?: number;
    hasMore?: boolean;
  };
};

function getVideoId(video: Video): string {
  const directId = video.video_id || video.youtube_id;

  if (directId) return String(directId);

  const possibleUrl =
    video.video_url ||
    video.source_url ||
    video.url;

  if (typeof possibleUrl === 'string') {
    const match = possibleUrl.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );

    if (match) return match[1];
  }

  if (
    typeof video.id === 'string' &&
    /^[a-zA-Z0-9_-]{11}$/.test(video.id)
  ) {
    return video.id;
  }

  return '';
}

function getThumbnail(video: Video): string {
  const customThumbnail =
    video.thumbnail_url ||
    video.thumbnail;

  if (
    typeof customThumbnail === 'string' &&
    customThumbnail.startsWith('https://')
  ) {
    return customThumbnail;
  }

  const videoId = getVideoId(video);

  return videoId
    ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
    : '';
}

function getChannel(video: Video): string {
  return (
    video.channel_name ||
    video.channel ||
    'UT-VL Creator'
  );
}

function getVideosFromResponse(
  response: ApiResponse
): Video[] {
  if (Array.isArray(response.videos)) {
    return response.videos;
  }

  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (
    response.data &&
    !Array.isArray(response.data) &&
    Array.isArray(response.data.videos)
  ) {
    return response.data.videos;
  }

  if (Array.isArray(response.items)) {
    return response.items;
  }

  return [];
}

function matchesCategory(
  video: Video,
  category: string
): boolean {
  if (category === 'For You') return true;

  const text = [
    video.title,
    video.description,
    video.category,
    video.channel_name,
    video.channel,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const terms: Record<string, string[]> = {
    'Artificial Intelligence': [
      'artificial intelligence',
      'machine learning',
      'deep learning',
      'neural network',
      ' ai ',
      'robotics',
    ],
    Science: [
      'science',
      'physics',
      'chemistry',
      'biology',
      'cosmology',
      'astronomy',
      'universe',
      'space',
    ],
    Technology: [
      'technology',
      'computer',
      'programming',
      'software',
      'engineering',
      'hardware',
      'internet',
    ],
    Business: [
      'business',
      'entrepreneur',
      'startup',
      'management',
      'company',
      'economics',
    ],
    Finance: [
      'finance',
      'financial',
      'stock market',
      'investing',
      'investment',
      'trading',
      'banking',
    ],
    Mathematics: [
      'mathematics',
      'math',
      'algebra',
      'calculus',
      'geometry',
      'statistics',
    ],
    Physics: [
      'physics',
      'quantum',
      'mechanics',
      'relativity',
      'thermodynamics',
      'electromagnetism',
    ],
  };

  const keywords = terms[category] || [category.toLowerCase()];

  return keywords.some((keyword) =>
    text.includes(keyword)
  );
}

const VideoCard = React.memo(
  ({
    video,
    onPress,
  }: {
    video: Video;
    onPress: () => void;
  }) => {
    const thumbnail = getThumbnail(video);

    return (
      <Pressable
        style={styles.videoCard}
        onPress={onPress}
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

          <View style={styles.playIndicator}>
            <Text style={styles.playIcon}>▶</Text>
          </View>
        </View>

        <View style={styles.videoInformation}>
          <Text
            style={styles.videoTitle}
            numberOfLines={2}
          >
            {video.title || 'Untitled video'}
          </Text>

          <Text
            style={styles.channelName}
            numberOfLines={1}
          >
            {getChannel(video)}
          </Text>

          {!!video.category && (
            <Text
              style={styles.videoCategory}
              numberOfLines={1}
            >
              {String(video.category)}
            </Text>
          )}
        </View>
      </Pressable>
    );
  }
);

export default function ExploreScreen() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState('For You');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const [selectedLanguage, setSelectedLanguage] =
    useState('en-IN');

  const [languageModalVisible, setLanguageModalVisible] =
    useState(false);

  const [recognizing, setRecognizing] = useState(false);
  const [voiceError, setVoiceError] = useState('');

  const offsetRef = useRef(0);
  const hasMoreRef = useRef(true);
  const loadingRef = useRef(false);
  const mountedRef = useRef(true);

  useSpeechRecognitionEvent('start', () => {
    setRecognizing(true);
    setVoiceError('');
  });

  useSpeechRecognitionEvent('end', () => {
    setRecognizing(false);
  });

  useSpeechRecognitionEvent('result', (event) => {
    const transcript = event.results?.[0]?.transcript;

    if (typeof transcript === 'string' && transcript.trim()) {
      setSearch(transcript.trim());
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    setRecognizing(false);

    if (event.error === 'aborted') return;

    setVoiceError(
      event.message || 'Voice recognition failed. Please try again.'
    );
  });

  const loadVideos = useCallback(
    async (reset = false) => {
      if (loadingRef.current) return;

      if (!reset && !hasMoreRef.current) return;

      loadingRef.current = true;

      if (reset) {
        offsetRef.current = 0;
        hasMoreRef.current = true;
        setLoading(true);
        setError('');
      } else {
        setLoadingMore(true);
      }

      try {
        const offset = reset ? 0 : offsetRef.current;

        const response = await fetch(
          `${API_URL}?limit=${PAGE_SIZE}&offset=${offset}`
        );

        if (!response.ok) {
          throw new Error(
            `Server returned HTTP ${response.status}`
          );
        }

        const result =
          (await response.json()) as ApiResponse;

        if (result.success === false) {
          throw new Error(
            'The video service returned an error.'
          );
        }

        const incoming = getVideosFromResponse(result);

        const validVideos = incoming.filter(
          (video) =>
            video &&
            typeof video.title === 'string' &&
            video.title.length > 0
        );

        if (!mountedRef.current) return;

        setVideos((previous) => {
          const combined = reset
            ? validVideos
            : [...previous, ...validVideos];

          const unique = new Map<string, Video>();

          combined.forEach((video, index) => {
            const id = getVideoId(video);

            const key = id
              ? `youtube:${id}`
              : `fallback:${video.id ?? `${video.title}:${video.channel_name || video.channel || ''}:${index}`}`;

            if (!unique.has(key)) {
              unique.set(key, video);
            }
          });

          return Array.from(unique.values());
        });

        offsetRef.current = offset + incoming.length;

        hasMoreRef.current =
          incoming.length === PAGE_SIZE &&
          incoming.length > 0;
      } catch (err) {
        if (mountedRef.current) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load videos.'
          );
        }
      } finally {
        loadingRef.current = false;

        if (mountedRef.current) {
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    mountedRef.current = true;
    loadVideos(true);

    return () => {
      mountedRef.current = false;
    };
  }, [loadVideos]);

  useEffect(() => {
    return () => {
      try {
        ExpoSpeechRecognitionModule.abort();
      } catch {
        // Recognition may already be inactive.
      }
    };
  }, []);

  const startVoiceSearch = useCallback(async () => {
    setVoiceError('');

    try {
      const permission =
        await ExpoSpeechRecognitionModule.requestPermissionsAsync();

      if (!permission.granted) {
        setVoiceError(
          'Microphone permission is required for voice search.'
        );
        return;
      }

      ExpoSpeechRecognitionModule.start({
        lang: selectedLanguage,
        interimResults: true,
        continuous: false,
      });
    } catch (err) {
      setVoiceError(
        err instanceof Error
          ? err.message
          : 'Could not start voice search.'
      );
    }
  }, [selectedLanguage]);

  const toggleVoiceSearch = useCallback(() => {
    if (recognizing) {
      ExpoSpeechRecognitionModule.stop();
      return;
    }

    startVoiceSearch();
  }, [recognizing, startVoiceSearch]);

  const selectedLanguageLabel =
    LANGUAGES.find(
      (language) => language.code === selectedLanguage
    )?.label || 'English (India)';

  const filteredVideos = useMemo(() => {
    const query = search.trim().toLowerCase();

    return videos.filter((video) => {
      const matchesSearch =
        !query ||
        [
          video.title,
          video.description,
          video.channel_name,
          video.channel,
          video.category,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(query);

      return (
        matchesSearch &&
        matchesCategory(video, selectedCategory)
      );
    });
  }, [videos, search, selectedCategory]);

  const openVideo = useCallback((video: Video) => {
    const id = getVideoId(video);

    if (!id) return;

    router.push({
      pathname: '/video',
      params: {
        id,
        title: video.title || 'Untitled video',
        channel: getChannel(video),
        description: video.description || '',
        thumbnail: getThumbnail(video),
      },
    });
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    loadVideos(true);
  }, [loadVideos]);

  const renderVideo = useCallback(
    ({ item }: { item: Video }) => (
      <VideoCard
        video={item}
        onPress={() => openVideo(item)}
      />
    ),
    [openVideo]
  );

  const renderHeader = () => (
    <View>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>
            UT<Text style={styles.brandDot}>·</Text>VL
          </Text>

          <Text style={styles.headerSubtitle}>
            DISCOVER KNOWLEDGE
          </Text>
        </View>

        <View style={styles.headerMark}>
          <Text style={styles.headerMarkText}>↗</Text>
        </View>
      </View>

      <View style={styles.introduction}>
        <Text style={styles.heading}>
          Explore.
        </Text>

        <Text style={styles.description}>
          Discover ideas, understand the world,
          and expand what you know.
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search videos and topics"
          placeholderTextColor={COLORS.subtle}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
        />

        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <Text style={styles.clearSearch}>✕</Text>
          </Pressable>
        )}

        <Pressable
          onPress={toggleVoiceSearch}
          style={[
            styles.micButton,
            recognizing && styles.micButtonActive,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            recognizing ? 'Stop voice search' : 'Start voice search'
          }
        >
          <Text
            style={[
              styles.micIcon,
              recognizing && styles.micIconActive,
            ]}
          >
            {recognizing ? '■' : '🎙'}
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.languageSelector}
        onPress={() => setLanguageModalVisible(true)}
      >
        <Text style={styles.languageSelectorText}>
          Voice language: {selectedLanguageLabel}
        </Text>
        <Text style={styles.languageSelectorArrow}>⌄</Text>
      </Pressable>

      {recognizing && (
        <View style={styles.voiceStatus}>
          <View style={styles.recordingDot} />
          <Text style={styles.voiceStatusText}>
            Listening... Speak your search.
          </Text>
          <Pressable onPress={() => ExpoSpeechRecognitionModule.stop()}>
            <Text style={styles.stopVoiceText}>Stop</Text>
          </Pressable>
        </View>
      )}

      {!!voiceError && (
        <Text style={styles.voiceError}>
          {voiceError}
        </Text>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Browse topics
        </Text>
      </View>

      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
        renderItem={({ item }) => {
          const active = selectedCategory === item;

          return (
            <Pressable
              onPress={() => setSelectedCategory(item)}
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

      <View style={styles.resultsHeader}>
        <View>
          <Text style={styles.sectionTitle}>
            {selectedCategory === 'For You'
              ? 'Discover videos'
              : selectedCategory}
          </Text>

          <Text style={styles.resultsSubtitle}>
            Explore content from the UT-VL library.
          </Text>
        </View>

        <Text style={styles.resultCount}>
          {filteredVideos.length}
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={styles.stateContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.white}
          />
          <Text style={styles.stateText}>
            Loading discoveries...
          </Text>
        </View>
      );
    }

    if (error && videos.length === 0) {
      return (
        <View style={styles.stateContainer}>
          <Text style={styles.stateTitle}>
            Unable to load Discover
          </Text>

          <Text style={styles.stateText}>
            {error}
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => loadVideos(true)}
          >
            <Text style={styles.retryText}>
              Try again
            </Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.stateContainer}>
        <Text style={styles.emptyTitle}>
          No videos found
        </Text>

        <Text style={styles.stateText}>
          Try a different search or choose another topic.
        </Text>

        <Pressable
          onPress={() => {
            setSearch('');
            setSelectedCategory('For You');
          }}
        >
          <Text style={styles.resetText}>
            Clear filters
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <FlatList
        data={filteredVideos}
        keyExtractor={(item, index) => {
          const id = getVideoId(item);

          return id
            ? `youtube:${id}`
            : `video:${item.id ?? `${item.title}:${index}`}`;
        }}
        renderItem={renderVideo}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.white}
          />
        }
        onEndReached={() => {
          if (!search.trim() && selectedCategory === 'For You') {
            loadVideos(false);
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator
              style={styles.footerLoader}
              color={COLORS.white}
            />
          ) : undefined
        }
      />

      <Modal
        visible={languageModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.languageModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Voice search language
              </Text>

              <Pressable
                onPress={() => setLanguageModalVisible(false)}
              >
                <Text style={styles.modalClose}>✕</Text>
              </Pressable>
            </View>

            <Text style={styles.modalDescription}>
              Choose the language you will speak when searching.
            </Text>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.languageList}
            >
              {LANGUAGES.map((language) => {
                const active =
                  selectedLanguage === language.code;

                return (
                  <Pressable
                    key={language.code}
                    style={[
                      styles.languageOption,
                      active && styles.languageOptionActive,
                    ]}
                    onPress={() => {
                      setSelectedLanguage(language.code);
                      setLanguageModalVisible(false);
                      setVoiceError('');
                    }}
                  >
                    <Text
                      style={[
                        styles.languageOptionText,
                        active && styles.languageOptionTextActive,
                      ]}
                    >
                      {language.label}
                    </Text>

                    {active && (
                      <Text style={styles.languageCheck}>✓</Text>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    paddingHorizontal: 17,
    paddingTop: 10,
    paddingBottom: 35,
    flexGrow: 1,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 35,
  },

  brand: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 1.2,
  },

  brandDot: {
    color: COLORS.muted,
  },

  headerSubtitle: {
    color: COLORS.subtle,
    fontSize: 8,
    letterSpacing: 1.8,
    marginTop: 3,
    fontWeight: '700',
  },

  headerMark: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerMarkText: {
    color: COLORS.white,
    fontSize: 21,
  },

  introduction: {
    marginBottom: 23,
  },

  heading: {
    color: COLORS.white,
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: -1.5,
  },

  description: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 8,
    maxWidth: 300,
  },

  searchContainer: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    marginBottom: 10,
  },

  searchIcon: {
    color: COLORS.muted,
    fontSize: 24,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 13,
    paddingVertical: 0,
  },

  clearSearch: {
    color: COLORS.muted,
    fontSize: 17,
    padding: 5,
  },

  micButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 7,
  },

  micButtonActive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.white,
  },

  micIcon: {
    color: COLORS.white,
    fontSize: 16,
  },

  micIconActive: {
    color: COLORS.background,
    fontSize: 13,
  },

  languageSelector: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },

  languageSelectorText: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '600',
  },

  languageSelectorArrow: {
    color: COLORS.white,
    fontSize: 16,
    marginLeft: 9,
  },

  voiceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 9,
    marginBottom: 12,
  },

  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginRight: 9,
  },

  voiceStatusText: {
    flex: 1,
    color: COLORS.white,
    fontSize: 11,
  },

  stopVoiceText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '800',
    paddingLeft: 8,
  },

  voiceError: {
    color: '#E0A0A0',
    fontSize: 11,
    lineHeight: 17,
    marginBottom: 12,
  },

  sectionHeader: {
    marginBottom: 5,
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
  },

  categoryList: {
    gap: 9,
    paddingVertical: 15,
  },

  categoryChip: {
    paddingHorizontal: 15,
    height: 37,
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },

  categoryChipActive: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.white,
  },

  categoryText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '700',
  },

  categoryTextActive: {
    color: COLORS.background,
  },

  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 17,
  },

  resultsSubtitle: {
    color: COLORS.subtle,
    fontSize: 10,
    marginTop: 5,
  },

  resultCount: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
  },

  videoCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    overflow: 'hidden',
    marginBottom: 17,
  },

  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.surfaceLight,
  },

  thumbnail: {
    width: '100%',
    height: '100%',
  },

  thumbnailFallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  fallbackText: {
    color: COLORS.muted,
    fontSize: 23,
    fontWeight: '900',
  },

  playIndicator: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#000000CC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  playIcon: {
    color: COLORS.white,
    fontSize: 12,
    marginLeft: 2,
  },

  videoInformation: {
    paddingHorizontal: 13,
    paddingVertical: 13,
  },

  videoTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 20,
  },

  channelName: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 7,
  },

  videoCategory: {
    color: COLORS.subtle,
    fontSize: 9,
    marginTop: 6,
    textTransform: 'uppercase',
  },

  stateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 55,
  },

  stateTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },

  stateText: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 9,
  },

  emptyTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
  },

  retryButton: {
    backgroundColor: COLORS.white,
    borderRadius: 9,
    paddingHorizontal: 23,
    paddingVertical: 11,
    marginTop: 18,
  },

  retryText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '800',
  },

  resetText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 17,
    textDecorationLine: 'underline',
  },

  footerLoader: {
    paddingVertical: 20,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: '#000000CC',
    justifyContent: 'flex-end',
  },

  languageModal: {
    maxHeight: '75%',
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 30,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  modalTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
  },

  modalClose: {
    color: COLORS.muted,
    fontSize: 20,
    padding: 5,
  },

  modalDescription: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 15,
  },

  languageList: {
    flexGrow: 0,
  },

  languageOption: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    borderRadius: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  languageOptionActive: {
    backgroundColor: COLORS.surfaceLight,
  },

  languageOptionText: {
    color: COLORS.muted,
    fontSize: 13,
  },

  languageOptionTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },

  languageCheck: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },
});
