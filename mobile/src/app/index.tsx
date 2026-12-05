import { WebView } from 'react-native-webview';
import React from 'react';
import {
  ImageBackground,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StatusBar,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

const COLORS = {
  background: '#070910',
  surface: '#101426',
  surfaceLight: '#171D35',
  purple: '#A78BFA',
  magenta: '#E879F9',
  cyan: '#67E8F9',
  white: '#F5F3FF',
  muted: '#9CA3B8',
  border: '#252B46',
};

const categories = [
  { title: 'Science', subtitle: 'Explore the unknown', icon: '✧', color: '#A78BFA' },
  { title: 'Technology', subtitle: 'Build the future', icon: '⌘', color: '#67E8F9' },
  { title: 'Business', subtitle: 'Think strategically', icon: '◇', color: '#F0ABFC' },
  { title: 'Innovation', subtitle: 'Discover new ideas', icon: '✦', color: '#FBBF24' },
];

const featured = [
  {
    title: 'Understanding the Universe',
    category: 'SCIENCE & COSMOLOGY',
    duration: 'Explore the cosmos',
    image:
      'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=900',
  },
  {
    title: 'The Next Era of AI',
    category: 'ARTIFICIAL INTELLIGENCE',
    duration: 'Explore intelligent systems',
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900',
  },
];
// Existing imports

function VideoPlayer({ videoId }: { videoId: string }) {
  return (
    <View style={{ height: 230, backgroundColor: '#000' }}>
      <WebView
        source={{
          uri: `https://www.youtube.com/embed/${videoId}?playsinline=1`,
        }}
        javaScriptEnabled
        domStorageEnabled
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction
      />
    </View>
  );
}
<VideoPlayer videoId="dQw4w9WgXcQ" />
// Existing function continues below

function SectionHeading({
  title,
  action,
}: {
  title: string;
  action?: string;
}) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>UT<Text style={styles.logoDot}>·</Text>VL</Text>
            <Text style={styles.logoCaption}>USE OF TIME FOR VALUE OF LIFE</Text>
          </View>

          <TouchableOpacity style={styles.profileButton} activeOpacity={0.8}>
            <Text style={styles.profileIcon}>◎</Text>
          </TouchableOpacity>
        </View>

        {/* COSMIC HERO */}
        <View style={styles.hero}>
          <ImageBackground
            source={{
              uri: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1400',
            }}
            resizeMode="cover"
            style={styles.heroImage}
            imageStyle={styles.heroImageStyle}
          >
            <View style={styles.heroOverlay} />

            <View style={styles.heroContent}>
              <Text style={styles.heroEyebrow}>YOUR LEARNING UNIVERSE</Text>

              <Text style={styles.heroTitle}>
                Think beyond.
                {'\n'}
                <Text style={styles.heroTitleAccent}>Build without limits.</Text>
              </Text>

              <Text style={styles.heroDescription}>
                Discover knowledge. Explore ideas.
                {'\n'}Build your future.
              </Text>

              <TouchableOpacity
                style={styles.exploreButton}
                activeOpacity={0.85}
              >
                <Text style={styles.exploreButtonText}>Explore your universe  ↗</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.heroBottomLabel}>
              <View style={styles.liveDot} />
              <Text style={styles.heroBottomText}>A UNIVERSE OF KNOWLEDGE</Text>
            </View>
          </ImageBackground>
        </View>

        {/* SEARCH */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            placeholder="Search knowledge, science, technology..."
            placeholderTextColor="#858BA5"
            style={styles.searchInput}
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchFilter}>
            <Text style={styles.searchFilterText}>☷</Text>
          </TouchableOpacity>
        </View>

        {/* CATEGORIES */}
        <SectionHeading title="Explore dimensions" action="View all  →" />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category.title}
              style={styles.categoryCard}
              activeOpacity={0.8}
            >
              <Text style={[styles.categoryIcon, { color: category.color }]}>
                {category.icon}
              </Text>
              <Text style={styles.categoryTitle}>{category.title}</Text>
              <Text style={styles.categorySubtitle}>{category.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* FEATURED CONTENT */}
        <SectionHeading title="Discover something extraordinary" action="See all  →" />

        {featured.map((item) => (
          <TouchableOpacity
            key={item.title}
            style={styles.featureCard}
            activeOpacity={0.85}
          >
            <Image source={{ uri: item.image }} style={styles.featureImage} />
            <View style={styles.featureGradient}>
              <Text style={styles.featureCategory}>{item.category}</Text>
              <Text style={styles.featureTitle}>{item.title}</Text>
              <Text style={styles.featureDuration}>{item.duration}</Text>
            </View>
            <View style={styles.playButton}>
              <Text style={styles.playIcon}>▶</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* LEARNING PROGRESS */}
        <SectionHeading title="Your journey" />

        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <View>
              <Text style={styles.progressEyebrow}>PERSONAL GROWTH</Text>
              <Text style={styles.progressTitle}>Keep moving forward.</Text>
            </View>
            <Text style={styles.progressSymbol}>✧</Text>
          </View>

          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>

          <View style={styles.progressBottom}>
            <Text style={styles.progressCaption}>Your learning journey starts here.</Text>
            <Text style={styles.progressPercentage}>0%</Text>
          </View>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>UT·VL</Text>
          <Text style={styles.footerText}>Discover knowledge. Explore ideas. Build your future.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  logo: {
    color: COLORS.white,
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  logoDot: {
    color: COLORS.cyan,
  },
  logoCaption: {
    color: COLORS.muted,
    fontSize: 8,
    letterSpacing: 1.7,
    marginTop: 2,
  },
  profileButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileIcon: {
    color: COLORS.cyan,
    fontSize: 27,
  },
  hero: {
    height: 390,
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#343052',
    marginBottom: 22,
    backgroundColor: '#11152A',
  },
  heroImage: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  heroImageStyle: {
    opacity: 0.78,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 7, 19, 0.43)',
  },
  heroContent: {
    paddingHorizontal: 22,
    paddingBottom: 65,
  },
  heroEyebrow: {
    color: COLORS.cyan,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2.2,
    marginBottom: 13,
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 34,
    lineHeight: 42,
    fontWeight: '900',
    letterSpacing: -1,
  },
  heroTitleAccent: {
    color: '#D7B8FF',
  },
  heroDescription: {
    color: '#D0D1E1',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 12,
  },
  exploreButton: {
    alignSelf: 'flex-start',
    marginTop: 19,
    paddingHorizontal: 17,
    paddingVertical: 12,
    borderRadius: 9,
    backgroundColor: '#9270E8',
    borderWidth: 1,
    borderColor: '#C4B5FD',
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  heroBottomLabel: {
    position: 'absolute',
    bottom: 17,
    left: 21,
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.cyan,
    marginRight: 8,
  },
  heroBottomText: {
    color: '#D5D7E8',
    fontSize: 8,
    letterSpacing: 1.7,
  },
  searchContainer: {
    height: 55,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#393653',
    backgroundColor: '#111426',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 30,
  },
  searchIcon: {
    color: COLORS.cyan,
    fontSize: 27,
    marginRight: 9,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 12,
    paddingVertical: 0,
  },
  searchFilter: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: '#242440',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchFilterText: {
    color: COLORS.purple,
    fontSize: 20,
  },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 4,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
    flex: 1,
    paddingRight: 8,
  },
  sectionAction: {
    color: COLORS.cyan,
    fontSize: 10,
    fontWeight: '700',
  },
  categoryList: {
    paddingBottom: 27,
    gap: 11,
  },
  categoryCard: {
    width: 145,
    height: 125,
    borderRadius: 16,
    padding: 14,
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryIcon: {
    fontSize: 25,
    marginBottom: 8,
  },
  categoryTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },
  categorySubtitle: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 5,
  },
  featureCard: {
    height: 190,
    borderRadius: 17,
    overflow: 'hidden',
    marginBottom: 13,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  featureImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  featureGradient: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    padding: 17,
    backgroundColor: 'rgba(5, 7, 18, 0.48)',
  },
  featureCategory: {
    color: COLORS.cyan,
    fontSize: 8,
    letterSpacing: 1.7,
    fontWeight: '800',
    marginBottom: 7,
  },
  featureTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '900',
  },
  featureDuration: {
    color: '#D0D2E5',
    fontSize: 10,
    marginTop: 5,
  },
  playButton: {
    position: 'absolute',
    right: 15,
    top: 15,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(167, 139, 250, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    color: '#FFFFFF',
    fontSize: 12,
    marginLeft: 2,
  },
  progressCard: {
    padding: 18,
    borderRadius: 17,
    backgroundColor: '#111426',
    borderWidth: 1,
    borderColor: '#39304F',
    marginBottom: 28,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 19,
  },
  progressEyebrow: {
    color: COLORS.magenta,
    fontSize: 8,
    letterSpacing: 1.7,
    fontWeight: '800',
    marginBottom: 7,
  },
  progressTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
  },
  progressSymbol: {
    color: COLORS.purple,
    fontSize: 32,
  },
  progressTrack: {
    height: 7,
    backgroundColor: '#292D45',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    width: '0%',
    height: '100%',
    backgroundColor: COLORS.cyan,
    borderRadius: 5,
  },
  progressBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  progressCaption: {
    color: COLORS.muted,
    fontSize: 10,
  },
  progressPercentage: {
    color: COLORS.cyan,
    fontSize: 10,
    fontWeight: '800',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerLogo: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 7,
    textAlign: 'center',
  },
});

