
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  bg: '#070910',
  card: '#111426',
  border: '#292D48',
  white: '#F5F3FF',
  muted: '#929BB3',
  cyan: '#67E8F9',
  purple: '#B9A1FF',
};

const categories = [
  'All',
  'Science',
  'Technology',
  'AI & ML',
  'Business',
  'Engineering',
];

export default function VideoScreen() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('All');

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        contentContainerStyle={s.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.header}>
          <View>
            <Text style={s.brand}>UT<Text style={{color:C.cyan}}>·</Text>VL</Text>
            <Text style={s.caption}>KNOWLEDGE DISCOVERY SYSTEM</Text>
          </View>
          <Text style={s.headerLabel}>VIDEO / 01</Text>
        </View>

        <Text style={s.eyebrow}>EXPLORE YOUR UNIVERSE</Text>
        <Text style={s.title}>Discover.</Text>
        <Text style={s.subtitle}>
          Explore knowledge, technology and ideas worth your time.
        </Text>

        <View style={s.search}>
          <Text style={s.searchIcon}>⌕</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search videos and knowledge..."
            placeholderTextColor="#858BA5"
            style={s.input}
            returnKeyType="search"
          />
          <TouchableOpacity
            onPress={() => setQuery('')}
            style={s.clear}
          >
            <Text style={s.clearText}>×</Text>
          </TouchableOpacity>
        </View>

        <Text style={s.sectionTitle}>Explore dimensions</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.categories}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              onPress={() => setSelected(category)}
              style={[
                s.category,
                selected === category && s.categoryActive,
              ]}
            >
              <Text style={[
                s.categoryText,
                selected === category && s.categoryTextActive,
              ]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={s.sectionHeader}>
          <View>
            <Text style={s.sectionTitle}>Featured knowledge</Text>
            <Text style={s.sectionCaption}>CURATED FOR DISCOVERY</Text>
          </View>
          <Text style={s.number}>01 — 02</Text>
        </View>

        <View style={s.emptyCard}>
          <View style={s.emptyVisual}>
            <Text style={s.visualCode}>UT·VL / VIDEO ENGINE</Text>
            <View style={s.visualCircle}>
              <Text style={s.visualSymbol}>▶</Text>
            </View>
            <Text style={s.visualTitle}>Your next discovery</Text>
            <Text style={s.visualSubtitle}>
              Educational content will appear here.
            </Text>
          </View>
          <View style={s.cardFooter}>
            <Text style={s.cardLabel}>VIDEO LIBRARY</Text>
            <Text style={s.cardStatus}>AWAITING CONTENT</Text>
          </View>
        </View>

        <View style={s.info}>
          <Text style={s.infoTitle}>Knowledge without boundaries.</Text>
          <Text style={s.infoText}>
            Discover science, engineering, artificial intelligence,
            business and the ideas shaping tomorrow.
          </Text>
        </View>

        <Text style={s.footer}>THINK BEYOND. BUILD WITHOUT LIMITS.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  container: { padding: 21, paddingBottom: 45 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 38,
  },
  brand: { color: C.white, fontSize: 27, fontWeight: '900', letterSpacing: 1.5 },
  caption: { color: C.muted, fontSize: 7, letterSpacing: 1.5, marginTop: 3 },
  headerLabel: { color: C.cyan, fontSize: 9, letterSpacing: 1.3 },
  eyebrow: { color: C.cyan, fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  title: { color: C.white, fontSize: 37, fontWeight: '900', marginTop: 8 },
  subtitle: { color: C.muted, fontSize: 12, lineHeight: 20, marginTop: 8 },
  search: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    marginTop: 25,
    marginBottom: 29,
  },
  searchIcon: { color: C.cyan, fontSize: 25, marginRight: 10 },
  input: { flex: 1, color: C.white, fontSize: 11 },
  clear: { paddingHorizontal: 7 },
  clearText: { color: C.muted, fontSize: 22 },
  sectionTitle: { color: C.white, fontSize: 17, fontWeight: '800' },
  categories: { gap: 9, paddingVertical: 16, paddingBottom: 29 },
  category: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
  },
  categoryActive: { borderColor: C.cyan, backgroundColor: '#142431' },
  categoryText: { color: C.muted, fontSize: 10, fontWeight: '700' },
  categoryTextActive: { color: C.cyan },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionCaption: { color: C.muted, fontSize: 8, letterSpacing: 1.3, marginTop: 6 },
  number: { color: C.purple, fontSize: 9 },
  emptyCard: {
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
  },
  emptyVisual: {
    height: 205,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#11172B',
  },
  visualCode: {
    position: 'absolute',
    top: 17,
    left: 16,
    color: C.cyan,
    fontSize: 8,
    letterSpacing: 1.5,
  },
  visualCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: C.purple,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#25203D',
  },
  visualSymbol: { color: C.cyan, fontSize: 17 },
  visualTitle: { color: C.white, fontSize: 17, fontWeight: '800', marginTop: 15 },
  visualSubtitle: { color: C.muted, fontSize: 10, marginTop: 6 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
  },
  cardLabel: { color: C.white, fontSize: 9, fontWeight: '800' },
  cardStatus: { color: C.purple, fontSize: 8, fontWeight: '800' },
  info: {
    marginTop: 25,
    padding: 18,
    borderLeftWidth: 2,
    borderLeftColor: C.purple,
    backgroundColor: '#101426',
  },
  infoTitle: { color: C.white, fontSize: 14, fontWeight: '800' },
  infoText: { color: C.muted, fontSize: 11, lineHeight: 19, marginTop: 8 },
  footer: {
    color: C.muted,
    fontSize: 8,
    textAlign: 'center',
    letterSpacing: 1.3,
    marginTop: 32,
  },
});
