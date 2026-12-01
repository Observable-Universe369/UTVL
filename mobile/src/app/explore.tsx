
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const COLORS = {
  background: '#070910',
  surface: '#111426',
  surfaceLight: '#191D35',
  border: '#292D48',
  white: '#F5F3FF',
  muted: '#969CB5',
  purple: '#B9A1FF',
  cyan: '#67E8F9',
  pink: '#E879F9',
};

const topics = [
  { name: 'All', icon: '✦' },
  { name: 'Science', icon: '✧' },
  { name: 'Technology', icon: '⌘' },
  { name: 'AI & ML', icon: '◈' },
  { name: 'Business', icon: '◇' },
  { name: 'Engineering', icon: '⚙' },
  { name: 'Innovation', icon: '✳' },
];

const discoveries = [
  {
    id: '1',
    category: 'SCIENCE & COSMOLOGY',
    title: 'Understanding the Universe',
    description: 'Explore space, galaxies, black holes and the origins of our universe.',
    icon: '✧',
    color: '#A78BFA',
    tag: 'SCIENCE',
  },
  {
    id: '2',
    category: 'ARTIFICIAL INTELLIGENCE',
    title: 'The Next Era of AI',
    description: 'Discover machine learning, neural networks and intelligent systems.',
    icon: '⌘',
    color: '#67E8F9',
    tag: 'TECHNOLOGY',
  },
  {
    id: '3',
    category: 'COMPUTER SCIENCE',
    title: 'Inside Modern Computing',
    description: 'Understand the systems powering the digital world.',
    icon: '◈',
    color: '#E879F9',
    tag: 'TECHNOLOGY',
  },
  {
    id: '4',
    category: 'BUSINESS & FINANCE',
    title: 'Understanding Financial Markets',
    description: 'Explore markets, economics, investing and financial systems.',
    icon: '◇',
    color: '#FBBF24',
    tag: 'BUSINESS',
  },
  {
    id: '5',
    category: 'ENGINEERING & INNOVATION',
    title: 'Engineering Tomorrow',
    description: 'Discover emerging technologies and the future of engineering.',
    icon: '⚙',
    color: '#67E8F9',
    tag: 'ENGINEERING',
  },
];

export default function ExploreScreen() {
  const [search, setSearch] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('All');

  const filteredDiscoveries = discoveries.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    const matchesTopic =
      selectedTopic === 'All' ||
      item.tag === selectedTopic.toUpperCase() ||
      (selectedTopic === 'AI & ML' && item.category.includes('ARTIFICIAL INTELLIGENCE')) ||
      (selectedTopic === 'Science' && item.category.includes('SCIENCE')) ||
      (selectedTopic === 'Innovation' && item.category.includes('INNOVATION'));

    return matchesSearch && matchesTopic;
  });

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
            <Text style={styles.brand}>UT<Text style={styles.brandAccent}>·</Text>VL</Text>
            <Text style={styles.eyebrow}>EXPLORE YOUR UNIVERSE</Text>
          </View>

          <View style={styles.headerOrb}>
            <Text style={styles.orbText}>✦</Text>
          </View>
        </View>

        {/* INTRODUCTION */}
        <View style={styles.intro}>
          <Text style={styles.kicker}>DISCOVER MORE. THINK DEEPER.</Text>
          <Text style={styles.title}>
            Explore the
            {'\n'}
            <Text style={styles.titleAccent}>unknown.</Text>
          </Text>
          <Text style={styles.subtitle}>
            A universe of knowledge, ideas and opportunities awaits you.
          </Text>
        </View>

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search topics, knowledge and ideas..."
            placeholderTextColor="#858BA5"
            style={styles.searchInput}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={styles.clearButton}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* TOPIC FILTERS */}
        <Text style={styles.sectionTitle}>Explore dimensions</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.topicList}
        >
          {topics.map((topic) => {
            const active = selectedTopic === topic.name;

            return (
              <TouchableOpacity
                key={topic.name}
                onPress={() => setSelectedTopic(topic.name)}
                style={[styles.topicChip, active && styles.topicChipActive]}
                activeOpacity={0.8}
              >
                <Text style={[styles.topicIcon, active && styles.activeText]}>
                  {topic.icon}
                </Text>
                <Text style={[styles.topicText, active && styles.activeText]}>
                  {topic.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* DISCOVERIES */}
        <View style={styles.discoverHeading}>
          <View>
            <Text style={styles.sectionTitle}>Knowledge discoveries</Text>
            <Text style={styles.sectionSubtitle}>
              Explore ideas that expand your thinking.
            </Text>
          </View>
          <Text style={styles.resultCount}>{filteredDiscoveries.length} results</Text>
        </View>

        {filteredDiscoveries.length > 0 ? (
          filteredDiscoveries.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.discoveryCard}
              activeOpacity={0.85}
            >
              <View style={[styles.discoveryIconBox, { borderColor: item.color + '65' }]}>
                <Text style={[styles.discoveryIcon, { color: item.color }]}>
                  {item.icon}
                </Text>
              </View>

              <View style={styles.discoveryContent}>
                <Text style={[styles.discoveryCategory, { color: item.color }]}>
                  {item.category}
                </Text>
                <Text style={styles.discoveryTitle}>{item.title}</Text>
                <Text style={styles.discoveryDescription}>
                  {item.description}
                </Text>
              </View>

              <Text style={styles.arrow}>↗</Text>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>⌕</Text>
            <Text style={styles.emptyTitle}>No discoveries found</Text>
            <Text style={styles.emptyDescription}>
              Try another search or select a different topic.
            </Text>
          </View>
        )}

        {/* FUTURE SECTION */}
        <View style={styles.futureCard}>
          <Text style={styles.futureEyebrow}>THE POSSIBILITIES ARE ENDLESS</Text>
          <Text style={styles.futureTitle}>Your curiosity has no limits.</Text>
          <Text style={styles.futureDescription}>
            Discover knowledge. Explore ideas. Build your future.
          </Text>
          <Text style={styles.futureSymbol}>✧</Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>UT·VL</Text>
          <Text style={styles.footerCaption}>USE OF TIME FOR VALUE OF LIFE</Text>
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
    paddingHorizontal: 19,
    paddingTop: 12,
    paddingBottom: 45,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 34,
  },
  brand: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  brandAccent: {
    color: COLORS.cyan,
  },
  eyebrow: {
    color: COLORS.muted,
    fontSize: 8,
    letterSpacing: 1.8,
    marginTop: 2,
  },
  headerOrb: {
    height: 42,
    width: 42,
    borderRadius: 21,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: '#494064',
    justifyContent: 'center',
    alignItems: 'center',
  },
  orbText: {
    color: COLORS.purple,
    fontSize: 22,
  },
  intro: {
    marginBottom: 23,
  },
  kicker: {
    color: COLORS.cyan,
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '800',
    marginBottom: 12,
  },
  title: {
    color: COLORS.white,
    fontSize: 39,
    lineHeight: 45,
    fontWeight: '900',
    letterSpacing: -1.2,
  },
  titleAccent: {
    color: COLORS.purple,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 12,
    maxWidth: 290,
  },
  searchBox: {
    height: 54,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#383451',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 31,
  },
  searchIcon: {
    color: COLORS.cyan,
    fontSize: 27,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 12,
    paddingVertical: 0,
  },
  clearButton: {
    color: COLORS.muted,
    fontSize: 17,
    padding: 5,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
  },
  topicList: {
    gap: 9,
    paddingVertical: 16,
  },
  topicChip: {
    height: 39,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  topicChipActive: {
    backgroundColor: '#292343',
    borderColor: COLORS.purple,
  },
  topicIcon: {
    color: COLORS.muted,
    fontSize: 13,
  },
  topicText: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  activeText: {
    color: COLORS.white,
  },
  discoverHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },
  resultCount: {
    color: COLORS.cyan,
    fontSize: 9,
    fontWeight: '700',
  },
  discoveryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 13,
    marginBottom: 11,
    minHeight: 112,
  },
  discoveryIconBox: {
    width: 47,
    height: 47,
    borderRadius: 13,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  discoveryIcon: {
    fontSize: 23,
  },
  discoveryContent: {
    flex: 1,
  },
  discoveryCategory: {
    fontSize: 7,
    letterSpacing: 1.1,
    fontWeight: '800',
    marginBottom: 6,
  },
  discoveryTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },
  discoveryDescription: {
    color: COLORS.muted,
    fontSize: 9,
    lineHeight: 15,
    marginTop: 5,
  },
  arrow: {
    color: COLORS.cyan,
    fontSize: 17,
    marginLeft: 7,
  },
  emptyState: {
    alignItems: 'center',
    padding: 35,
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyIcon: {
    color: COLORS.purple,
    fontSize: 30,
  },
  emptyTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 10,
  },
  emptyDescription: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 7,
    textAlign: 'center',
  },
  futureCard: {
    backgroundColor: '#17152B',
    borderWidth: 1,
    borderColor: '#4A386A',
    borderRadius: 18,
    padding: 20,
    marginTop: 23,
    overflow: 'hidden',
  },
  futureEyebrow: {
    color: COLORS.cyan,
    fontSize: 8,
    letterSpacing: 1.5,
    fontWeight: '800',
  },
  futureTitle: {
    color: COLORS.white,
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '900',
    marginTop: 12,
    maxWidth: 240,
  },
  futureDescription: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 8,
    lineHeight: 17,
  },
  futureSymbol: {
    position: 'absolute',
    right: 15,
    top: 18,
    color: COLORS.purple,
    fontSize: 48,
    opacity: 0.7,
  },
  footer: {
    alignItems: 'center',
    marginTop: 30,
  },
  footerBrand: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 2,
  },
  footerCaption: {
    color: COLORS.muted,
    fontSize: 7,
    letterSpacing: 1.5,
    marginTop: 5,
  },
});
