
import React, { useMemo, useRef, useState } from 'react';

import {
  Animated,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const COLORS = {
  background: '#000000',
  surface: '#080808',
  text: '#FFFFFF',
  secondary: '#A1A1A1',
  muted: '#666666',
  border: '#202020',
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

const VIDEOS = [
  {
    id: '1',
    title: 'Understanding the Future of Artificial Intelligence',
    creator: 'Technology & Innovation',
    duration: '18:42',
    category: 'Artificial Intelligence',
    views: '12K views',
    thumbnail:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900',
  },
  {
    id: '2',
    title: 'The Science Behind Our Universe',
    creator: 'Science Explained',
    duration: '24:15',
    category: 'Science',
    views: '8.4K views',
    thumbnail:
      'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=900',
  },
  {
    id: '3',
    title: 'How Modern Technology Is Changing Everything',
    creator: 'Future Knowledge',
    duration: '16:30',
    category: 'Technology',
    views: '9.2K views',
    thumbnail:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=900',
  },
  {
    id: '4',
    title: 'The Mathematics of Our Reality',
    creator: 'Advanced Learning',
    duration: '21:08',
    category: 'Mathematics',
    views: '5.7K views',
    thumbnail:
      'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=900',
  },
];

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('For You');

  const scrollY = useRef(new Animated.Value(0)).current;

  const headerHeight = scrollY.interpolate({
    inputRange: [0, 130],
    outputRange: [190, 0],
    extrapolate: 'clamp',
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 90, 130],
    outputRange: [1, 0.2, 0],
    extrapolate: 'clamp',
  });

  const filteredVideos = useMemo(() => {
    return VIDEOS.filter((video) => {
      const matchesSearch =
        video.title.toLowerCase().includes(search.toLowerCase()) ||
        video.creator.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === 'For You' ||
        video.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory]);

  const renderVideo = (video: (typeof VIDEOS)[number]) => (
    <Pressable
      key={video.id}
      style={styles.videoCard}
      onPress={() => {
        // Connect your existing video-player navigation here.
      }}
    >
      <View style={styles.thumbnailContainer}>
        <Image
          source={{ uri: video.thumbnail }}
          style={styles.thumbnail}
          resizeMode="cover"
        />

        <View style={styles.duration}>
          <Text style={styles.durationText}>
            {video.duration}
          </Text>
        </View>
      </View>

      <View style={styles.videoInformation}>
        <View style={styles.videoText}>
          <Text style={styles.videoTitle} numberOfLines={2}>
            {video.title}
          </Text>

          <Text style={styles.creator}>
            {video.creator} · {video.views}
          </Text>
        </View>

        <Pressable
          style={styles.moreButton}
          hitSlop={10}
        >
          <Text style={styles.moreText}>⋮</Text>
        </Pressable>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#000000"
      />

      <Animated.View
        style={[
          styles.collapsibleHeader,
          {
            height: headerHeight,
            opacity: headerOpacity,
          },
        ]}
      >
        {/* APP HEADER */}

        <View style={styles.topBar}>
          <View>
            <Text style={styles.logo}>UT·VL</Text>
            <Text style={styles.tagline}>
              USE OF TIME FOR VALUE OF LIFE
            </Text>
          </View>

          <Pressable style={styles.profileButton}>
            <Text style={styles.profileText}>U</Text>
          </Pressable>
        </View>

        {/* SEARCH */}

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

        {/* CATEGORIES */}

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
      </Animated.View>

      {/* VIDEO FEED */}

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feed}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
      >
        <View style={styles.feedHeading}>
          <Text style={styles.sectionTitle}>
            {search.length > 0 ? 'Search Results' : 'Discover'}
          </Text>

          <Text style={styles.sectionSubtitle}>
            Knowledge worth your time.
          </Text>
        </View>

        {filteredVideos.length > 0 ? (
          filteredVideos.map(renderVideo)
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              No videos found
            </Text>
            <Text style={styles.emptySubtitle}>
              Try another search or category.
            </Text>
          </View>
        )}

        <View style={styles.endOfFeed}>
          <View style={styles.endLine} />
          <Text style={styles.endText}>UT·VL</Text>
          <View style={styles.endLine} />
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  collapsibleHeader: {
    overflow: 'hidden',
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

  profileButton: {
    width: 38,
    height: 38,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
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
    letterSpacing: -0.5,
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

  moreButton: {
    paddingHorizontal: 8,
    paddingVertical: 1,
  },

  moreText: {
    color: COLORS.text,
    fontSize: 23,
  },

  emptyState: {
    paddingVertical: 80,
    alignItems: 'center',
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
