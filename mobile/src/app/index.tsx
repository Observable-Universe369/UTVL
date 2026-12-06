npx expo install react-native-svg

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import { WebView } from 'react-native-webview';
import Svg, {
  Circle,
  Ellipse,
  Line,
  Path,
  Rect,
} from 'react-native-svg';

// ======================================================
// UT-VL DESIGN SYSTEM
// ======================================================

const C = {
  background: '#0B0D12',
  surface: '#151821',
  surface2: '#20232D',
  border: '#292E3A',
  text: '#F4F5F7',
  secondary: '#A5AAB5',
  muted: '#737B89',
  accent: '#A78BFA',
  cyan: '#67E8F9',
  white: '#FFFFFF',
  danger: '#F87171',
};

const API_URL =
  'https://utvl-edge-api.irraakfinance.workers.dev/api/videos';

type IconName =
  | 'home'
  | 'discover'
  | 'library'
  | 'account'
  | 'search'
  | 'bookmark'
  | 'play'
  | 'back'
  | 'more'
  | 'refresh'
  | 'close'
  | 'video'
  | 'clock'
  | 'settings'
  | 'check'
  | 'filter'
  | 'description';

type Video = {
  video_id: string;
  title: string;
  description?: string;
  category?: string;
  channel_name?: string;
  thumbnail_url?: string;
  source_url?: string;
};

type Tab = 'Home' | 'Discover' | 'Library' | 'Account';

// ======================================================
// CUSTOM UT-VL SVG ICON SYSTEM
// ======================================================

function UTIcon({
  name,
  size = 24,
  color = C.secondary,
  active = false,
}: {
  name: IconName;
  size?: number;
  color?: string;
  active?: boolean;
}) {
  const stroke = active ? C.accent : color;
  const sw = 2.1;

  const paths: Record<IconName, React.ReactNode> = {
    home: (
      <>
        <Path
          d="M4 11.5L12 4L20 11.5"
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M6.5 10V20H17.5V10"
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M10 20V14H14V20"
          stroke={C.cyan}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
    discover: (
      <>
        <Circle
          cx="10.5"
          cy="10.5"
          r="6.5"
          stroke={stroke}
          strokeWidth={sw}
        />
        <Path
          d="M15.5 15.5L21 21"
          stroke={C.cyan}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <Path
          d="M8 13L10 8L13 10L8 13Z"
          fill={stroke}
        />
      </>
    ),
    library: (
      <>
        <Rect
          x="4"
          y="4"
          width="16"
          height="16"
          rx="2.5"
          stroke={stroke}
          strokeWidth={sw}
        />
        <Path
          d="M8 9H16M8 13H16M8 17H13"
          stroke={C.cyan}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </>
    ),
    account: (
      <>
        <Circle
          cx="12"
          cy="8"
          r="4"
          stroke={stroke}
          strokeWidth={sw}
        />
        <Path
          d="M4 21C4 16.8 7.2 14 12 14C16.8 14 20 16.8 20 21"
          stroke={C.cyan}
          strokeWidth={sw}
          strokeLinecap="round"
        />
      </>
    ),
    search: (
      <>
        <Circle
          cx="10.5"
          cy="10.5"
          r="6.5"
          stroke={stroke}
          strokeWidth={sw}
        />
        <Path
          d="M15.5 15.5L21 21"
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
        />
      </>
    ),
    bookmark: (
      <Path
        d="M6 4.5C6 3.7 6.7 3 7.5 3H16.5C17.3 3 18 3.7 18 4.5V21L12 17L6 21V4.5Z"
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
        fill={active ? C.accent : 'none'}
        fillOpacity={active ? 0.2 : 0}
      />
    ),
    play: (
      <>
        <Circle
          cx="12"
          cy="12"
          r="9"
          stroke={stroke}
          strokeWidth={1.8}
        />
        <Path
          d="M10 8L16 12L10 16V8Z"
          fill={C.cyan}
        />
      </>
    ),
    back: (
      <Path
        d="M19 12H5M5 12L12 5M5 12L12 19"
        stroke={stroke}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
    more: (
      <>
        <Circle cx="5" cy="12" r="1.5" fill={stroke} />
        <Circle cx="12" cy="12" r="1.5" fill={stroke} />
        <Circle cx="19" cy="12" r="1.5" fill={stroke} />
      </>
    ),
    refresh: (
      <Path
        d="M20 7V12H15M4 17V12H9M5.5 9A7 7 0 0 1 18 7L20 12M4 12L6 17A7 7 0 0 0 18.5 15"
        stroke={stroke}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
    close: (
      <Path
        d="M6 6L18 18M18 6L6 18"
        stroke={stroke}
        strokeWidth={sw}
        strokeLinecap="round"
      />
    ),
    video: (
      <>
        <Rect
          x="3"
          y="6"
          width="13"
          height="12"
          rx="2"
          stroke={stroke}
          strokeWidth={sw}
        />
        <Path
          d="M16 10L21 7V17L16 14"
          stroke={C.cyan}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      </>
    ),
    clock: (
      <>
        <Circle
          cx="12"
          cy="12"
          r="9"
          stroke={stroke}
          strokeWidth={sw}
        />
        <Path
          d="M12 7V12L16 14"
          stroke={C.cyan}
          strokeWidth={sw}
          strokeLinecap="round"
        />
      </>
    ),
    settings: (
      <>
        <Circle
          cx="12"
          cy="12"
          r="3"
          stroke={stroke}
          strokeWidth={sw}
        />
        <Path
          d="M19 13.5L21 15L19 18L16.5 17.5L15 19.5L15 22H9L9 19.5L7.5 17.5L5 18L3 15L5 13.5V10.5L3 9L5 6L7.5 6.5L9 4.5V2H15V4.5L16.5 6.5L19 6L21 9L19 10.5V13.5Z"
          stroke={stroke}
          strokeWidth={1.4}
          strokeLinejoin="round"
          transform="translate(0 0) scale(0.85) translate(2 2)"
        />
      </>
    ),
    check: (
      <Path
        d="M5 12L10 17L20 7"
        stroke={C.cyan}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
    filter: (
      <Path
        d="M3 5H21M6 12H18M10 19H14"
        stroke={stroke}
        strokeWidth={sw}
        strokeLinecap="round"
      />
    ),
    description: (
      <>
        <Path
          d="M5 4H19V20H5Z"
          stroke={stroke}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        <Path
          d="M8 9H16M8 13H16M8 17H13"
          stroke={C.cyan}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </>
    ),
  };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      {paths[name]}
    </Svg>
  );
}

// ======================================================
// VIDEO DATA AND PLAYBACK
// ======================================================

async function fetchVideos(): Promise<Video[]> {
  const response = await fetch(`${API_URL}?limit=50`);

  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.success || !Array.isArray(data.videos)) {
    throw new Error(data.error || 'Unable to load videos');
  }

  return data.videos;
}

function getPlayableUrl(video: Video): string | null {
  const url = video.source_url?.trim();

  if (url) {
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );

    if (match) {
      return `https://www.youtube.com/embed/${match[1]}?playsinline=1`;
    }

    return url;
  }

  if (/^[a-zA-Z0-9_-]{11}$/.test(video.video_id)) {
    return `https://www.youtube.com/embed/${video.video_id}?playsinline=1`;
  }

  return null;
}

// ======================================================
// REUSABLE COMPONENTS
// ======================================================

function VideoCard({
  video,
  saved,
  onPress,
  onSave,
}: {
  video: Video;
  saved: boolean;
  onPress: () => void;
  onSave: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <View style={styles.videoCard}>
      <Pressable
        onPress={onPress}
        style={styles.thumbnailContainer}
      >
        {video.thumbnail_url ? (
          <Image
            source={{ uri: video.thumbnail_url }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.thumbnailPlaceholder}>
            <UTIcon name="video" size={42} color={C.secondary} />
          </View>
        )}

        <View style={styles.playOverlay}>
          <UTIcon name="play" size={42} color={C.white} />
        </View>
      </Pressable>

      <View style={styles.videoInformation}>
        <View style={styles.channelAvatar}>
          <Text style={styles.avatarLetter}>
            {(video.channel_name || 'U').charAt(0).toUpperCase()}
          </Text>
        </View>

        <Pressable style={styles.videoText} onPress={onPress}>
          <Text style={styles.videoTitle} numberOfLines={2}>
            {video.title}
          </Text>
          <Text style={styles.videoMeta} numberOfLines={1}>
            {video.channel_name || 'UT-VL Discovery'}
            {video.category ? ` · ${video.category}` : ''}
          </Text>
        </Pressable>

        <Pressable
          style={styles.moreButton}
          onPress={() => setMenuOpen(!menuOpen)}
        >
          <UTIcon name="more" size={22} />
        </Pressable>
      </View>

      {menuOpen && (
        <View style={styles.actionMenu}>
          <Pressable
            style={styles.menuItem}
            onPress={() => {
              onSave();
              setMenuOpen(false);
            }}
          >
            <UTIcon name="bookmark" size={19} color={C.text} />
            <Text style={styles.menuText}>
              {saved ? 'Remove from saved' : 'Save to library'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.menuItem}
            onPress={() => {
              onPress();
              setMenuOpen(false);
            }}
          >
            <UTIcon name="play" size={19} color={C.text} />
            <Text style={styles.menuText}>Play video</Text>
          </Pressable>
        </View>
      )}

      {saved && (
        <View style={styles.savedIndicator}>
          <UTIcon name="bookmark" size={13} color={C.accent} />
          <Text style={styles.savedIndicatorText}>Saved</Text>
        </View>
      )}
    </View>
  );
}

function NavButton({
  icon,
  label,
  active,
  onPress,
}: {
  icon: IconName;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={styles.tabButton}
      onPress={onPress}
    >
      <UTIcon
        name={icon}
        size={23}
        active={active}
      />
      <Text style={[styles.tabLabel, active && styles.activeTabLabel]}>
        {label}
      </Text>
      {active && <View style={styles.activeIndicator} />}
    </Pressable>
  );
}

// ======================================================
// MAIN APPLICATION
// ======================================================

export default function HomeScreen() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [tab, setTab] = useState<Tab>('Home');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const [savedVideos, setSavedVideos] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  const categories = [
    'All',
    'Science',
    'Technology',
    'AI',
    'Business',
    'Innovation',
    'Mathematics',
    'Finance',
  ];

  const loadVideos = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    setError('');

    try {
      const result = await fetchVideos();
      setVideos(result);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to connect to UT-VL'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  const filteredVideos = useMemo(() => {
    return videos.filter(video => {
      const q = search.toLowerCase().trim();

      const matchesSearch =
        !q ||
        video.title?.toLowerCase().includes(q) ||
        video.category?.toLowerCase().includes(q) ||
        video.channel_name?.toLowerCase().includes(q);

      const matchesCategory =
        category === 'All' ||
        video.category?.toLowerCase().includes(category.toLowerCase());

      return matchesSearch && matchesCategory;
    });
  }, [videos, search, category]);

  const savedList = videos.filter(video =>
    savedVideos.includes(video.video_id)
  );

  const historyList = history
    .map(id => videos.find(video => video.video_id === id))
    .filter((video): video is Video => Boolean(video));

  const openVideo = (video: Video) => {
    if (!getPlayableUrl(video)) {
      setError('No supported playback URL is available.');
      return;
    }

    setHistory(previous => [
      video.video_id,
      ...previous.filter(id => id !== video.video_id),
    ]);

    setSelectedVideo(video);
  };

  const toggleSave = (video: Video) => {
    setSavedVideos(previous =>
      previous.includes(video.video_id)
        ? previous.filter(id => id !== video.video_id)
        : [...previous, video.video_id]
    );
  };

  const title =
    tab === 'Home' ? 'Discover' :
    tab === 'Discover' ? 'Explore' :
    tab === 'Library' ? 'Your Library' : 'Account';

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={C.background} />

      <View style={styles.app}>

        {/* HEADER */}

        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.logoMark}>
              <Text style={styles.logoMarkText}>U</Text>
            </View>

            <View>
              <Text style={styles.logo}>
                UT<Text style={styles.logoDot}>·</Text>VL
              </Text>
              <Text style={styles.logoCaption}>
                USE OF TIME FOR VALUE OF LIFE
              </Text>
            </View>
          </View>

          <Pressable
            style={styles.headerButton}
            onPress={() => setTab('Account')}
          >
            <UTIcon name="account" size={25} color={C.text} />
          </Pressable>
        </View>

        {/* SEARCH */}

        {tab !== 'Account' && (
          <View style={styles.searchBox}>
            <UTIcon name="search" size={21} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search videos and topics"
              placeholderTextColor={C.muted}
              style={styles.searchInput}
              returnKeyType="search"
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch('')}>
                <UTIcon name="close" size={19} />
              </Pressable>
            )}
          </View>
        )}

        {/* MAIN CONTENT */}

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadVideos(true)}
              tintColor={C.accent}
            />
          }
        >
          {tab === 'Account' ? (
            <View>
              <Text style={styles.pageTitle}>Account</Text>
              <Text style={styles.pageSubtitle}>
                Your UT-VL application space
              </Text>

              <View style={styles.accountCard}>
                <View style={styles.accountAvatar}>
                  <UTIcon name="account" size={39} color={C.accent} />
                </View>
                <Text style={styles.accountTitle}>Welcome to UT·VL</Text>
                <Text style={styles.accountDescription}>
                  Discover knowledge. Explore ideas. Build your future.
                </Text>
              </View>

              <Text style={styles.sectionTitle}>Your activity</Text>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Watch history</Text>
                <Text style={styles.infoValue}>{history.length}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Saved videos</Text>
                <Text style={styles.infoValue}>{savedVideos.length}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Feed service</Text>
                <Text style={styles.infoValue}>UT-VL API</Text>
              </View>
            </View>
          ) : tab === 'Library' ? (
            <View>
              <Text style={styles.pageTitle}>Your Library</Text>
              <Text style={styles.pageSubtitle}>
                Your saved videos and watch history
              </Text>

              <Text style={styles.sectionTitle}>Saved videos</Text>

              {savedList.length === 0 ? (
                <View style={styles.emptyCard}>
                  <UTIcon name="bookmark" size={37} />
                  <Text style={styles.emptyTitle}>No saved videos</Text>
                  <Text style={styles.emptyDescription}>
                    Use the video menu to save videos here.
                  </Text>
                </View>
              ) : (
                savedList.map(video => (
                  <VideoCard
                    key={video.video_id}
                    video={video}
                    saved
                    onPress={() => openVideo(video)}
                    onSave={() => toggleSave(video)}
                  />
                ))
              )}

              <Text style={styles.sectionTitle}>Watch history</Text>

              {historyList.length === 0 ? (
                <Text style={styles.mutedText}>
                  Your watched videos will appear here.
                </Text>
              ) : (
                historyList.map(video => (
                  <VideoCard
                    key={video.video_id}
                    video={video}
                    saved={savedVideos.includes(video.video_id)}
                    onPress={() => openVideo(video)}
                    onSave={() => toggleSave(video)}
                  />
                ))
              )}
            </View>
          ) : (
            <View>
              {tab === 'Home' && (
                <View style={styles.welcomeCard}>
                  <Text style={styles.welcomeEyebrow}>WELCOME TO UT·VL</Text>
                  <Text style={styles.welcomeTitle}>
                    Make your time valuable.
                  </Text>
                  <Text style={styles.welcomeDescription}>
                    Discover knowledge, ideas and opportunities.
                  </Text>
                </View>
              )}

              <Text style={styles.pageTitle}>{title}</Text>
              <Text style={styles.pageSubtitle}>
                Discover content worth your time.
              </Text>

              {/* CATEGORY FILTER */}

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryList}
              >
                {categories.map(item => (
                  <Pressable
                    key={item}
                    onPress={() => setCategory(item)}
                    style={[
                      styles.categoryChip,
                      category === item && styles.categoryActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        category === item && styles.categoryActiveText,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              {/* FEED */}

              <View style={styles.feedHeader}>
                <Text style={styles.sectionTitle}>Recommended videos</Text>

                <Pressable
                  onPress={() => loadVideos(true)}
                  style={styles.refreshButton}
                >
                  <UTIcon name="refresh" size={21} />
                </Pressable>
              </View>

              {loading ? (
                <View style={styles.emptyCard}>
                  <ActivityIndicator size="large" color={C.accent} />
                  <Text style={styles.stateText}>
                    Loading UT-VL videos...
                  </Text>
                </View>
              ) : error ? (
                <View style={styles.emptyCard}>
                  <UTIcon name="video" size={37} />
                  <Text style={styles.emptyTitle}>
                    Unable to load videos
                  </Text>
                  <Text style={styles.emptyDescription}>{error}</Text>
                  <Pressable
                    style={styles.primaryButton}
                    onPress={() => loadVideos()}
                  >
                    <Text style={styles.primaryButtonText}>Try again</Text>
                  </Pressable>
                </View>
              ) : filteredVideos.length === 0 ? (
                <View style={styles.emptyCard}>
                  <UTIcon name="video" size={38} />
                  <Text style={styles.emptyTitle}>
                    {videos.length === 0
                      ? 'Your feed is getting ready'
                      : 'No videos found'}
                  </Text>
                  <Text style={styles.emptyDescription}>
                    {videos.length === 0
                      ? 'Approved videos will appear here when they are available in the UT-VL catalogue.'
                      : 'Try another search or category.'}
                  </Text>
                  <Pressable
                    style={styles.primaryButton}
                    onPress={() => {
                      setSearch('');
                      setCategory('All');
                      loadVideos(true);
                    }}
                  >
                    <Text style={styles.primaryButtonText}>
                      Refresh feed
                    </Text>
                  </Pressable>
                </View>
              ) : (
                filteredVideos.map(video => (
                  <VideoCard
                    key={video.video_id}
                    video={video}
                    saved={savedVideos.includes(video.video_id)}
                    onPress={() => openVideo(video)}
                    onSave={() => toggleSave(video)}
                  />
                ))
              )}
            </View>
          )}
        </ScrollView>

        {/* BOTTOM NAVIGATION */}

        <View style={styles.bottomNav}>
          <NavButton
            icon="home"
            label="Home"
            active={tab === 'Home'}
            onPress={() => setTab('Home')}
          />
          <NavButton
            icon="discover"
            label="Discover"
            active={tab === 'Discover'}
            onPress={() => setTab('Discover')}
          />
          <NavButton
            icon="library"
            label="Library"
            active={tab === 'Library'}
            onPress={() => setTab('Library')}
          />
          <NavButton
            icon="account"
            label="Account"
            active={tab === 'Account'}
            onPress={() => setTab('Account')}
          />
        </View>
      </View>

      {/* VIDEO PLAYER */}

      <Modal
        visible={selectedVideo !== null}
        animationType="slide"
        onRequestClose={() => setSelectedVideo(null)}
      >
        <SafeAreaView style={styles.playerScreen}>
          <View style={styles.playerHeader}>
            <Pressable
              onPress={() => setSelectedVideo(null)}
              style={styles.backButton}
            >
              <UTIcon name="back" size={24} color={C.text} />
            </Pressable>

            <Text style={styles.playerBrand}>UT·VL</Text>

            <View style={{ width: 30 }} />
          </View>

          {selectedVideo && getPlayableUrl(selectedVideo) && (
            <>
              <View style={styles.playerContainer}>
                <WebView
                  source={{ uri: getPlayableUrl(selectedVideo)! }}
                  javaScriptEnabled
                  domStorageEnabled
                  allowsFullscreenVideo
                  mediaPlaybackRequiresUserAction
                  style={styles.webView}
                />
              </View>

              <ScrollView contentContainerStyle={styles.playerDetails}>
                <Text style={styles.playerTitle}>
                  {selectedVideo.title}
                </Text>

                <Text style={styles.playerMeta}>
                  {selectedVideo.channel_name || 'UT-VL Discovery'}
                  {selectedVideo.category
                    ? ` · ${selectedVideo.category}`
                    : ''}
                </Text>

                <Pressable
                  style={styles.playerSave}
                  onPress={() => toggleSave(selectedVideo)}
                >
                  <UTIcon
                    name="bookmark"
                    size={21}
                    active={savedVideos.includes(selectedVideo.video_id)}
                  />
                  <Text style={styles.playerSaveText}>
                    {savedVideos.includes(selectedVideo.video_id)
                      ? 'Saved to library'
                      : 'Save to library'}
                  </Text>
                </Pressable>

                <View style={styles.descriptionCard}>
                  <View style={styles.descriptionHeadingRow}>
                    <UTIcon name="description" size={20} />
                    <Text style={styles.descriptionHeading}>
                      Description
                    </Text>
                  </View>

                  <Text style={styles.descriptionText}>
                    {selectedVideo.description ||
                      'No description available.'}
                  </Text>
                </View>
              </ScrollView>
            </>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

// ======================================================
// COMPLETE STYLESHEET
// ======================================================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.background,
  },
  app: {
    flex: 1,
    backgroundColor: C.background,
  },

  // Header
  header: {
    height: 65,
    paddingHorizontal: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  logoMark: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMarkText: {
    color: '#111111',
    fontSize: 21,
    fontWeight: '900',
  },
  logo: {
    color: C.text,
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  logoDot: {
    color: C.cyan,
  },
  logoCaption: {
    color: C.secondary,
    fontSize: 8,
    letterSpacing: 0.7,
    marginTop: 2,
  },
  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: C.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Search
  searchBox: {
    height: 47,
    marginHorizontal: 15,
    marginTop: 12,
    marginBottom: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: C.surface2,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: C.text,
    fontSize: 14,
    paddingVertical: 0,
  },

  // Content
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 13,
    paddingBottom: 25,
  },
  pageTitle: {
    color: C.text,
    fontSize: 23,
    fontWeight: '800',
    marginBottom: 5,
  },
  pageSubtitle: {
    color: C.secondary,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 17,
  },

  // Welcome
  welcomeCard: {
    padding: 19,
    borderRadius: 15,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 22,
  },
  welcomeEyebrow: {
    color: C.cyan,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  welcomeTitle: {
    color: C.text,
    fontSize: 23,
    fontWeight: '800',
    lineHeight: 30,
  },
  welcomeDescription: {
    color: C.secondary,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },

  // Categories
  categoryList: {
    gap: 9,
    paddingBottom: 19,
  },
  categoryChip: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: C.surface2,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  categoryActive: {
    backgroundColor: C.accent,
    borderColor: C.accent,
  },
  categoryText: {
    color: C.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  categoryActiveText: {
    color: '#111111',
  },

  // Feed
  feedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: C.text,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 13,
    marginBottom: 12,
  },
  refreshButton: {
    padding: 8,
  },
  videoCard: {
    marginBottom: 23,
  },
  thumbnailContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: C.surface2,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  thumbnailPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.surface2,
  },
  playOverlay: {
    position: 'absolute',
    alignSelf: 'center',
    top: '38%',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 30,
    padding: 5,
  },
  videoInformation: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 11,
    gap: 10,
  },
  channelAvatar: {
    width: 38,
    height: 38,
    borderRadius: 22,
    backgroundColor: '#34394A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    color: C.cyan,
    fontSize: 16,
    fontWeight: '800',
  },
  videoText: {
    flex: 1,
  },
  videoTitle: {
    color: C.text,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  videoMeta: {
    color: C.secondary,
    fontSize: 11,
    marginTop: 5,
  },
  moreButton: {
    paddingHorizontal: 5,
    paddingVertical: 4,
  },
  actionMenu: {
    alignSelf: 'flex-end',
    backgroundColor: '#252936',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    padding: 7,
    minWidth: 185,
    marginTop: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 11,
  },
  menuText: {
    color: C.text,
    fontSize: 13,
  },
  savedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 7,
  },
  savedIndicatorText: {
    color: C.accent,
    fontSize: 11,
  },

  // Empty states
  emptyCard: {
    minHeight: 180,
    padding: 23,
    borderRadius: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateText: {
    color: C.secondary,
    fontSize: 13,
    marginTop: 12,
  },
  emptyTitle: {
    color: C.text,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 7,
  },
  emptyDescription: {
    color: C.secondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 14,
  },
  primaryButton: {
    paddingHorizontal: 21,
    paddingVertical: 11,
    borderRadius: 9,
    backgroundColor: C.accent,
  },
  primaryButtonText: {
    color: '#111111',
    fontSize: 13,
    fontWeight: '800',
  },
  mutedText: {
    color: C.secondary,
    fontSize: 13,
  },

  // Navigation
  bottomNav: {
    height: 65,
    backgroundColor: C.surface,
    borderTopWidth: 1,
    borderTopColor: C.border,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabButton: {
    flex: 1,
    height: 63,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tabLabel: {
    color: C.secondary,
    fontSize: 10,
    fontWeight: '600',
  },
  activeTabLabel: {
    color: C.accent,
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    width: 22,
    height: 2,
    borderRadius: 2,
    backgroundColor: C.accent,
  },

  // Account
  accountCard: {
    alignItems: 'center',
    padding: 25,
    backgroundColor: C.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    marginVertical: 15,
  },
  accountAvatar: {
    width: 65,
    height: 65,
    borderRadius: 35,
    backgroundColor: C.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountTitle: {
    color: C.text,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 12,
  },
  accountDescription: {
    color: C.secondary,
    fontSize: 12,
    marginTop: 7,
    textAlign: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  infoLabel: {
    color: C.secondary,
    fontSize: 13,
  },
  infoValue: {
    color: C.text,
    fontSize: 13,
    fontWeight: '700',
  },

  // Player
  playerScreen: {
    flex: 1,
    backgroundColor: C.background,
  },
  playerHeader: {
    height: 55,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 5,
  },
  playerBrand: {
    color: C.text,
    fontSize: 19,
    fontWeight: '900',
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
  playerDetails: {
    padding: 17,
  },
  playerTitle: {
    color: C.text,
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 26,
  },
  playerMeta: {
    color: C.secondary,
    fontSize: 12,
    marginTop: 8,
  },
  playerSave: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 9,
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 22,
    backgroundColor: C.surface2,
    marginTop: 17,
  },
  playerSaveText: {
    color: C.text,
    fontSize: 13,
    fontWeight: '700',
  },
  descriptionCard: {
    padding: 16,
    marginTop: 18,
    borderRadius: 12,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  descriptionHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 11,
  },
  descriptionHeading: {
    color: C.text,
    fontSize: 15,
    fontWeight: '800',
  },
  descriptionText: {
    color: C.secondary,
    fontSize: 13,
    lineHeight: 21,
  },
});
